/**
 * A STATEMENT READ AS AN EQUATION — PURE (tested by `rules.test.js`). It was one of the rules of the flat world
 * `riddle-isle` « L'île aux énigmes », DELETED with its island, its engine and its stylesheet (founder, 2026-12-10: a
 * lesson has ONE world). What is left is what the yard of the lesson on putting a problem into an equation builds its statements
 * with; it goes when that lesson gets its own world on kit2d.
 */

/**
 * A station's statement, read as an equation. `station.text` is a list of strings and of marked pieces:
 *   { clue: 'Lx' | 'Lc' | 'Rx' | 'Rc', n, t }   a useful datum: n crates (it multiplies x) or n weights, left or right pan
 *   { clue: null, t }                          a datum that is useless
 *   { who: true | false, t, why? }             a quantity he may name as the unknown (one is right)
 * Returns the station with `eq` { Lx, Lc, Rx, Rc }, its solution `x`, the common `value` of both members for x, and
 * `answer` (the sentence given to the villager). Throws when the statement does not make a station he can solve on the
 * balance: whole positive solution, more crates on one pan and more weights on the other, at most 12 weights a pan.
 */
export function stationOf(station) {
  const eq = { Lx: 0, Lc: 0, Rx: 0, Rc: 0 };
  for (const p of station.text) if (p && typeof p === 'object' && p.clue) eq[p.clue] += p.n;
  const dx = eq.Lx - eq.Rx;
  const dc = eq.Rc - eq.Lc;
  const x = dx === 0 ? NaN : dc / dx;
  const ok =
    Number.isInteger(x) &&
    x > 0 &&
    Object.values(eq).every((n) => Number.isInteger(n) && n >= 0) &&
    eq.Lc <= 12 &&
    eq.Rc <= 12 &&
    eq.Lx <= 6 &&
    eq.Rx <= 6 &&
    station.text.filter((p) => p?.who === true).length === 1;
  if (!ok) throw new Error(`riddle-isle: the station of ${station.who} cannot be played on the balance`);
  return { ...station, eq, x, value: eq.Lx * x + eq.Lc, answer: station.answer(x) };
}
