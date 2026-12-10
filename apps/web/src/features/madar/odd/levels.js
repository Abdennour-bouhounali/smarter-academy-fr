/**
 * « Le pont des nombres » — ses 50 paliers et leurs planches (pur).
 *
 * Un VIDE d'une longueur donnée, des PLANCHES qui portent un nombre : il faut choisir celles (deux, plus tard trois)
 * qui le comblent EXACTEMENT. Du plus facile (deux planches jusqu'à 10) au plus fin (des fractions, des planches
 * « à scier » qui retirent de la longueur, des planches qui portent un calcul), en huit familles. Chaque palier a
 * trois sous-paliers A / B / C : des nombres plus grands, une planche de plus sur le quai.
 *
 * Les positions (0…149), l'adaptation, l'entrée par année et les points sont ceux des autres jeux de mathématiques
 * (sniper/levels.js, sniper/adapt.js, config/madar.php › sniper) ; seul le catalogue est propre au jeu.
 *
 * Une planche : { tokens, value } — `value` est exacte (un rationnel de sniper/cards.js). Une planche NÉGATIVE est
 * une COUPE : elle retire sa longueur du pont.
 */
import { rat } from '../sniper/cards';

const BRIDGE_DOMAINS = ['two', 'three', 'products', 'decimals', 'fractions', 'cuts', 'powers', 'mixed'];

const by = (sub, a, b, c) => [a, b, c][sub - 1];
const dec = (v) => {
  for (let k = 0; k <= 4; k += 1) if ((v.n * 10 ** k) % v.d === 0) return (Math.abs(v.n) / v.d).toFixed(k).replace('.', ',');
  return null;
};

// ── Les planches ────────────────────────────────────────────────────────────
const int = (n) => ({ tokens: [n < 0 ? `−${-n}` : String(n)], value: rat(n) });
const deci = (m, unit) => { const value = rat(m, unit); return { tokens: [(m < 0 ? '−' : '') + dec(value)], value }; };
/** Une fraction écrite telle quelle (2/8 reste 2/8 : on additionne des parts de même taille). */
const frac = (p, q) => ({ tokens: [...(p < 0 ? ['−'] : []), { frac: [String(Math.abs(p)), String(q)] }], value: rat(p, q) });
const expr = (tokens, value) => ({ tokens, value: typeof value === 'number' ? rat(value) : value });

const coprime = (p, q) => { let [a, b] = [p, q]; while (b) [a, b] = [b, a % b]; return a === 1; };
/** Une fraction irréductible plus petite que 2 (1/2, 3/4, 5/4…), de dénominateur pris dans `dens`. */
const someFrac = (rng, dens) => {
  for (;;) {
    const q = rng.pick(dens);
    const p = rng.int(1, 2 * q - 1);
    if (coprime(p, q)) return frac(p, q);
  }
};

const mul = (rng, hi) => { const a = rng.int(2, hi); const b = rng.int(2, hi); return expr([`${a} × ${b}`], a * b); };
const div = (rng, hi) => { const d = rng.int(2, 9); const q = rng.int(2, hi); return expr([`${q * d} ÷ ${d}`], q); };
const square = (rng, hi) => { const n = rng.int(2, hi); return expr([String(n), { sup: '2' }], n * n); };
const root = (rng, hi) => { const n = rng.int(2, hi); return expr([{ sqrt: String(n * n) }], n); };
const percent = (rng, sub) => { const p = rng.pick(by(sub, [10, 50], [10, 20, 25, 50], [5, 20, 25, 75])); const n = 20 * rng.int(1, by(sub, 5, 10, 20)); return expr([`${p} % de ${n}`], (p * n) / 100); };
const fracOf = (rng, sub) => {
  const [p, q] = rng.pick(by(sub, [[1, 2], [1, 4]], [[1, 2], [1, 3], [1, 4], [3, 4]], [[2, 3], [3, 4], [2, 5], [3, 5]]));
  const n = q * rng.int(2, by(sub, 8, 12, 20));
  return expr([{ frac: [String(p), String(q)] }, ` de ${n}`], (p * n) / q);
};

/** Un palier simple : `k` planches à choisir, toutes tirées par `draw(rng, sub)`. */
const L = (id, domain, k, draw, extra = {}) => ({ id, domain, k, draw, ...extra });
const ints = (lo, a, b, c) => (rng, sub) => int(rng.int(lo, by(sub, a, b, c)));
/** Une coupe sur `n` planches de la solution au moins (sinon le palier ne serait qu'une addition). */
const withCut = (n = 1) => ({ ok: (solution) => solution.filter((p) => p.value.n < 0).length >= n && solution.some((p) => p.value.n > 0) });
const cutInt = (rng, hi, share = 0.4) => int(rng.chance(share) ? -rng.int(1, Math.max(2, Math.floor(hi / 2))) : rng.int(2, hi));

export const BRIDGE_LEVELS = [
  // ── Deux planches ──
  L('two10', 'two', 2, ints(1, 5, 7, 9)),
  L('two20', 'two', 2, ints(2, 9, 12, 15)),
  L('two50', 'two', 2, ints(5, 25, 35, 45)),
  L('two100', 'two', 2, ints(11, 50, 70, 90)),
  L('twoTens', 'two', 2, (rng, sub) => int(10 * rng.int(2, by(sub, 20, 40, 60)))),
  L('two1000', 'two', 2, ints(101, 400, 650, 900)),
  // ── Trois planches ──
  L('three20', 'three', 3, ints(1, 6, 8, 10)),
  L('three50', 'three', 3, ints(3, 15, 20, 25)),
  L('three100', 'three', 3, ints(8, 30, 40, 50)),
  L('threeTens', 'three', 3, (rng, sub) => int(10 * rng.int(1, by(sub, 15, 25, 40)))),
  L('three500', 'three', 3, ints(25, 150, 200, 300)),
  L('three1000', 'three', 3, ints(101, 300, 400, 600)),
  // ── Des planches qui portent un produit ou un quotient ──
  L('mulSmall', 'products', 2, (rng, sub) => mul(rng, by(sub, 4, 5, 6))),
  L('mulTables', 'products', 2, (rng, sub) => mul(rng, by(sub, 6, 8, 9))),
  L('mulAndNumber', 'products', 2, (rng, sub) => (rng.chance(0.5) ? mul(rng, by(sub, 6, 8, 9)) : int(rng.int(5, by(sub, 30, 50, 70))))),
  L('divPlank', 'products', 2, (rng, sub) => div(rng, by(sub, 8, 10, 12))),
  L('mulDivMix', 'products', 2, (rng, sub) => (rng.chance(0.5) ? mul(rng, by(sub, 6, 8, 9)) : div(rng, by(sub, 9, 12, 15)))),
  L('mulThree', 'products', 3, (rng, sub) => mul(rng, by(sub, 4, 5, 7))),
  // ── Nombres décimaux ──
  L('decTenths', 'decimals', 2, (rng, sub) => deci(rng.int(1, by(sub, 30, 60, 99)), 10)),
  L('decToWhole', 'decimals', 2, (rng, sub) => deci(rng.int(1, by(sub, 30, 60, 99)), 10), {
    // Deux décimaux qui font un entier : le complément.
    solve: (rng, sub) => { const w = rng.int(1, by(sub, 3, 6, 10)); const a = rng.int(1, w * 10 - 1); return [deci(a, 10), deci(w * 10 - a, 10)]; },
  }),
  L('decThree', 'decimals', 3, (rng, sub) => deci(rng.int(1, by(sub, 20, 30, 40)), 10)),
  L('decHundredths', 'decimals', 2, (rng, sub) => deci(rng.int(5, by(sub, 150, 300, 500)), 100)),
  L('decMixed', 'decimals', 2, (rng, sub) => (rng.chance(0.5) ? deci(rng.int(1, by(sub, 30, 50, 80)), 10) : deci(rng.int(5, by(sub, 200, 400, 600)), 100))),
  L('decBig', 'decimals', 2, (rng, sub) => deci(rng.int(101, by(sub, 400, 700, 999)), 10)),
  L('decThreeMixed', 'decimals', 3, (rng, sub) => (rng.chance(0.5) ? deci(rng.int(1, by(sub, 20, 30, 50)), 10) : deci(rng.int(5, by(sub, 150, 250, 400)), 100))),
  // ── Fractions ──
  L('fracSame', 'fractions', 2, null, { same: (rng, sub) => rng.pick(by(sub, [4, 5], [6, 8], [10, 12])) }),
  L('fracHalves', 'fractions', 2, (rng, sub) => someFrac(rng, by(sub, [2, 4], [2, 4, 8], [4, 8]))),
  L('fracMultiple', 'fractions', 2, null, { dens: (rng, sub) => rng.pick(by(sub, [[3, 6], [5, 10]], [[3, 6], [3, 9], [5, 10]], [[4, 12], [3, 12], [5, 15]])) }),
  L('fracWhole', 'fractions', 2, (rng, sub) => (rng.chance(0.4) ? int(rng.int(1, by(sub, 2, 3, 4))) : someFrac(rng, by(sub, [2, 4], [2, 3, 4], [3, 4, 5]))), {
    ok: (solution) => solution.some((p) => p.value.d === 1) && solution.some((p) => p.value.d !== 1),
  }),
  L('fracThreeSame', 'fractions', 3, null, { same: (rng, sub) => rng.pick(by(sub, [5, 6], [8, 9], [10, 12])) }),
  L('fracUnlike', 'fractions', 2, (rng, sub) => someFrac(rng, by(sub, [2, 3], [2, 3, 4], [2, 3, 4, 6])), { ok: (s) => s[0].value.d !== s[1].value.d }),
  L('fracUnlike2', 'fractions', 2, (rng, sub) => someFrac(rng, by(sub, [2, 5, 10], [3, 4, 6, 12], [4, 5, 10, 20])), { ok: (s) => s[0].value.d !== s[1].value.d }),
  L('fracThreeMixed', 'fractions', 3, (rng, sub) => someFrac(rng, by(sub, [2, 4], [2, 4, 8], [2, 3, 6]))),
  // ── Des planches à scier (nombres relatifs) ──
  L('cutOne', 'cuts', 2, (rng, sub) => cutInt(rng, by(sub, 12, 16, 20)), withCut()),
  L('cutBig', 'cuts', 2, (rng, sub) => cutInt(rng, by(sub, 50, 75, 99)), withCut()),
  L('cutThree', 'cuts', 3, (rng, sub) => cutInt(rng, by(sub, 15, 25, 40), 0.3), withCut()),
  L('cutTwo', 'cuts', 3, (rng, sub) => cutInt(rng, by(sub, 20, 30, 50), 0.55), withCut(2)),
  L('cutDec', 'cuts', 2, (rng, sub) => { const m = rng.int(2, by(sub, 30, 50, 90)); return deci(rng.chance(0.4) ? -Math.max(1, Math.floor(m / 2)) : m, 10); }, withCut()),
  L('cutFrac', 'cuts', 2, (rng, sub) => { const f = someFrac(rng, by(sub, [2, 4], [2, 4, 8], [3, 6])); return rng.chance(0.4) ? frac(-f.value.n, f.value.d) : f; }, withCut()),
  L('cutMix', 'cuts', 3, (rng, sub) => cutInt(rng, by(sub, 30, 50, 99), 0.5), withCut()),
  // ── Carrés, puissances et racines ──
  L('squares', 'powers', 2, (rng, sub) => square(rng, by(sub, 6, 9, 12))),
  L('cubesPow2', 'powers', 2, (rng, sub) => {
    if (rng.chance(0.5)) { const k = rng.int(2, by(sub, 4, 5, 6)); return expr(['2', { sup: String(k) }], 2 ** k); }
    const n = rng.int(2, by(sub, 3, 4, 5)); return expr([String(n), { sup: '3' }], n ** 3);
  }),
  L('roots', 'powers', 2, (rng, sub) => root(rng, by(sub, 9, 12, 15))),
  L('squaresRoots', 'powers', 2, (rng, sub) => rng.pick([square, root, (r) => int(r.int(2, 30))])(rng, by(sub, 6, 9, 12))),
  L('pow10', 'powers', 2, (rng, sub) => { const a = rng.int(1, 9); const k = rng.int(1, by(sub, 2, 3, 3)); return expr([`${a} × 10`, { sup: String(k) }], a * 10 ** k); }),
  // ── Des planches qui portent un calcul ──
  L('percentPlank', 'mixed', 2, percent),
  L('fracOfPlank', 'mixed', 2, fracOf),
  L('prioPlank', 'mixed', 2, (rng, sub) => { const a = rng.int(1, by(sub, 9, 15, 25)); const b = rng.int(2, by(sub, 5, 7, 9)); const c = rng.int(2, by(sub, 5, 7, 9)); return expr([`${a} + ${b} × ${c}`], a + b * c); }),
  L('allThree', 'mixed', 3, (rng, sub) => rng.pick([(r) => mul(r, by(sub, 5, 7, 9)), (r) => square(r, by(sub, 5, 7, 9)), (r) => int(r.int(3, 40))])(rng)),
  L('champion', 'mixed', 3, (rng) => rng.pick([(r) => percent(r, 3), (r) => fracOf(r, 3), (r) => cutInt(r, 40, 1), (r) => square(r, 9), (r) => deci(r.int(5, 99), 10), (r) => mul(r, 9)])(rng)),
].map((l, i) => ({ ...l, n: i + 1 }));

export const bridgeLevelAt = (n) => BRIDGE_LEVELS[Math.min(BRIDGE_LEVELS.length, Math.max(1, n)) - 1];

/** Les planches d'un palier pour UNE énigme : les paliers « même dénominateur » fixent le leur une fois par énigme. */
export function drawerOf(meta, rng, sub) {
  if (meta.same) { const q = meta.same(rng, sub); return () => frac(rng.int(1, q + 2), q); }
  if (meta.dens) { const dens = meta.dens(rng, sub); return () => someFrac(rng, dens); }
  return () => meta.draw(rng, sub);
}

/** Les familles, chacune avec ses paliers (la carte de l'accueil). */
export function bridgeLevelsByDomain() {
  return BRIDGE_DOMAINS.map((domain) => ({ domain, levels: BRIDGE_LEVELS.filter((l) => l.domain === domain) }));
}
