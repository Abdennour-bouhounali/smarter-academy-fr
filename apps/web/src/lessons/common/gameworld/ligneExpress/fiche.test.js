import { describe, expect, it } from 'vitest';
import { proveBench } from '../../../../test/benchProof';
import { benchOf, isOrAbout, longest, ruled, ruleTex, texN } from './fiche';

const of = (kind, more = {}) => benchOf({ kind, ...more });
const after = (spec, patch) => {
  const v = { ...spec.first, ...patch };
  return { ...v, ...(spec.settle?.(v) ?? {}) };
};

describe('Ligne Express — the benches of the fiche', () => {
  it('every bench draws what it is given, and every challenge is won by his hand, never at the opening', () => {
    proveBench(
      of('machine', { plus: 4 }),
      [{ x: 15 }, { b: 4 }],
      [
        { a: 0, b: 0, x: 0 },
        { a: 8, b: 8, x: 20 },
        { a: 1, b: 0, x: 20 },
      ],
    );
    proveBench(
      of('line'),
      [{ y: 8 }, { a: 0.5, y: 2 }],
      [
        { a: 0, r: 9, x: 18, y: 0 },
        { a: 9, r: 0, x: 1, y: 9 },
        { a: 2.3, r: 0, x: 1, y: 2.3 },
      ],
    );
    proveBench(
      of('ratio'),
      [{ a: 7 }, { x: 5, y: 40, a: 8 }],
      [
        { x: 60, y: 1, a: 999 },
        { x: 1, y: 999, a: 0 },
        { x: 7, y: 40, a: 40 / 7 },
      ],
    );
    proveBench(
      of('situations'),
      [{ x: 13 }, { start: 250 }],
      [
        { x: 0, per: 1, start: 999 },
        { x: 20, per: 99, start: 0 },
        { x: 0, start: 0 },
      ],
    );
  });

  it('the battery: never more than its 100 cells, and his tries stay beside each other', () => {
    for (let a = 0; a <= 8; a += 1)
      for (let b = 0; b <= 8; b += 1) {
        const x = longest({ a, b });
        expect(a * x + b).toBeLessThanOrEqual(100);
        expect(x === 20 || a * (x + 1) + b > 100).toBe(true);
      }
    const spec = of('machine', { plus: 4 });
    let v = after(spec, {});
    for (const x of [5, 2, 5]) v = { ...v, ...after(spec, { ...v, x }) };
    expect(v.tried).toEqual([3, 2, 5]);
    expect(after(spec, { ...v, b: 4 }).tried).toEqual([5]); // another function, another table
    // as many cells drawn as the image says
    for (const s of [
      { a: 4, b: 0, x: 15 },
      { a: 5, b: 4, x: 7 },
    ])
      expect(spec.draw(after(spec, s)).svg.match(/rx="5"/g)).toHaveLength(s.a * s.x + s.b);
  });

  it('the ruler draws d only through the origin and a point of d, on one unit for both axes', () => {
    expect(ruled({ a: 2, r: 0, x: 4, y: 8 })).toBe(true);
    expect(ruled({ a: 2, r: 3, x: 3, y: 6 })).toBe(false); // the window's trap: a right point, no origin
    expect(ruled({ a: 2, r: 0, x: 4, y: 7.5 })).toBe(false);
    const spec = of('line');
    const [p, q] = [spec.drag.m([46 + 33 * 4, 336 - 33 * 8], {}), spec.drag.m([46 + 33 * 5, 336 - 33 * 7], {})];
    expect([q.x - p.x, p.y - q.y]).toEqual([1, 1]);
  });

  it('the seconds stretched to the meeting point say y ÷ x', () => {
    const spec = of('ratio');
    for (const [x, y] of [
      [36, 252],
      [5, 40],
      [7, 40],
    ]) {
      const v = { x, y, a: 1 };
      expect(spec.drag.a([610, 0], v).a * x).toBeCloseTo(y, 9); // the meeting point stands at 610
      expect(spec.press.divide(v).a * x).toBeCloseTo(y, 9);
    }
  });

  it('writes a rule the way the lesson does', () => {
    expect(ruleTex(4)).toBe('4x');
    expect(ruleTex(1, 3)).toBe('x + 3');
    expect(texN(1200)).toBe('1\\,200');
    expect(isOrAbout(7)).toBe('= 7');
    expect(isOrAbout(40 / 7)).toBe('\\approx 5{,}71');
  });
});

describe('the benches’ French typography', () => {
  const outside = (s) =>
    String(s)
      .split(/\$[^$]*\$/)
      .join('');
  it('a no-break space before « : ; ! ? » and inside « », in every sentence a bench writes', () => {
    for (const lab of [{ kind: 'machine', plus: 4 }, { kind: 'line' }, { kind: 'ratio' }, { kind: 'situations' }]) {
      const spec = benchOf(lab);
      const states = [spec.first, ...spec.cases.map((c) => (typeof c.set === 'function' ? c.set(spec.first) : c.set))];
      const said = states.flatMap((s) => {
        const v = { ...spec.first, ...s };
        return spec.draw({ ...v, ...(spec.settle?.(v) ?? {}) }).lines;
      });
      for (const s of [spec.tag, ...spec.quests.map((q) => q.ask), ...spec.cases.map((c) => c.label), ...said])
        expect(outside(s), s).not.toMatch(/ [:;!?»]|« /);
    }
  });
});
