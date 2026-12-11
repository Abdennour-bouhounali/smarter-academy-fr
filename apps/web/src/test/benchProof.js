// THE PROOF OF A BENCH (gameworld/kit2d/bench.js): what every rule window's bench must hold, whatever its world.
import { expect } from 'vitest';

/** Nothing he sees is broken: no « NaN », no « undefined », every formula closed, at most four lines. */
const readable = (shown, where) => {
  const text = [shown.formula ?? '', ...(shown.lines ?? [])];
  for (const t of [...text, shown.svg]) expect(String(t), where).not.toMatch(/NaN|undefined|Infinity|null|\[object/);
  for (const t of text) expect((t.match(/\$/g) ?? []).length % 2, `${where}: ${t}`).toBe(0);
  expect(shown.lines?.length ?? 0, where).toBeLessThanOrEqual(4);
  expect(shown.svg.length, where).toBeGreaterThan(50);
};

/**
 * `wins[i]`: what he sets to win the i-th challenge, from the opening state. `others`: states to draw as well (the ends
 * of what the fields accept).
 */
export function proveBench(spec, wins = [], others = []) {
  const settled = (s) => ({ ...s, ...(spec.settle?.(s) ?? {}) });
  const first = settled({ ...spec.first });
  readable(spec.draw(first), `${spec.kind}, opening`);
  expect(/data-(drag|press)=/.test(spec.draw(first).svg), `${spec.kind}: the scene answers his hand`).toBe(true);
  const quests = spec.quests ?? [];
  expect(wins.length, `${spec.kind}: one win per challenge`).toBe(quests.length);
  quests.forEach((q, i) => {
    expect(Boolean(q.ok(first)), `${spec.kind}: « ${q.ask} » is not won at the opening`).toBe(false);
    const then = settled({ ...first, ...wins[i] });
    expect(Boolean(q.ok(then)), `${spec.kind}: « ${q.ask} » can be won`).toBe(true);
    readable(spec.draw(then), `${spec.kind}, challenge ${i + 1}`);
  });
  for (const c of spec.cases ?? [])
    readable(
      spec.draw(settled({ ...first, ...(typeof c.set === 'function' ? c.set(first) : c.set) })),
      `${spec.kind}, ${c.label}`,
    );
  for (const o of others) readable(spec.draw(settled({ ...first, ...o })), `${spec.kind}, ${JSON.stringify(o)}`);
}
