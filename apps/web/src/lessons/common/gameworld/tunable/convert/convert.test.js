import { describe, expect, it } from 'vitest';
import {
  TIMES,
  answerOf,
  askTex,
  checkConvert,
  convertedOf,
  fromUnit,
  handlesOf,
  holdTex,
  linesOf,
  mustChoose,
  numTex,
  numText,
  outcomeOf,
  planOf,
  playOf,
  powerExp,
  rightTime,
  rowTex,
  runWords,
  setHandle,
  sideExp,
  sizeLabel,
  sizeMul,
  startHis,
  startTex,
  timeLabel,
  toUnit,
  winOf,
} from './convert';

const S = { host: 'Le maître-nageur' };
const CHAIN = { kind: 'chain' };
const POWER = { kind: 'power' };
const slide = { q: 'speed', v: 54, from: ['km', 'h'], to: ['m', 's'] };
const swim = { q: 'speed', v: 20, from: ['m', 's'], to: ['km', 'h'] };
const pump = { q: 'flow', v: 9, from: ['m³', 'h'], to: ['L', 'min'] };
const tap = { q: 'flow', v: 2, from: ['L', 's'], to: ['L', 'min'] };
const big = { q: 'speed', v: 300, from: ['cm', 's'], to: ['m', 's'] };
const tiles = { dim: 2, big: 'm', small: 'cm', v: 3, dir: 'down' };
const tank = { dim: 3, big: 'm', small: 'cm', v: 2, dir: 'down' };
const litres = { dim: 3, big: 'm', small: 'dm', v: 5, dir: 'down', litre: true };
const back = { dim: 2, big: 'm', small: 'cm', v: 400, dir: 'up' };

describe('convert — the plan of a chain', () => {
  it('km/h to m/s: the distance first, then the duration, then a division', () => {
    const P = planOf(slide);
    expect(P.steps).toEqual(['size', 'time']);
    expect([P.k, P.sizeDir, P.T, P.down, P.bigT, P.smallT]).toEqual([1000, 0, 3600, true, 'h', 's']);
    expect(convertedOf(slide)).toBe(15);
    expect(handlesOf(CHAIN, slide)).toEqual(['size', 'time', 'v']);
  });
  it('m/s to km/h: the duration first, then the distance', () => {
    const P = planOf(swim);
    expect(P.steps).toEqual(['time', 'size']);
    expect([P.sizeDir, P.down, P.bigT]).toEqual([1, false, 'h']);
    expect(convertedOf(swim)).toBe(72);
  });
  it('a unit that does not change gives no handle', () => {
    expect(handlesOf(CHAIN, tap)).toEqual(['time', 'v']);
    expect(handlesOf(CHAIN, big)).toEqual(['size', 'v']);
    expect(convertedOf(tap)).toBe(120);
    expect(convertedOf(pump)).toBe(150);
  });
  it('the choices of a handle are said', () => {
    expect([0, 1, 2].map((c) => sizeLabel(slide, c))).toEqual(['× 1 000', '÷ 1 000', '× 100']);
    expect(sizeLabel(swim, 2)).toBe('÷ 100');
    expect(sizeMul(swim, 1)).toBe(1 / 1000);
    expect(timeLabel(slide, TIMES.indexOf(3600))).toBe('3 600 s');
    expect(TIMES[rightTime(tap)]).toBe(60);
  });
});

describe('convert — a launch of a chain', () => {
  const win = winOf(CHAIN, slide);
  it('the handles that win', () => {
    expect(win).toEqual({ size: 0, time: 2, v: 15 });
    expect(answerOf(CHAIN, slide)).toEqual([0, 2, 15]);
    expect(answerOf(CHAIN, tap)).toEqual([0, 0, 120]);
    expect(answerOf(CHAIN, slide).every((v) => Number.isInteger(v) && v >= 0 && v < 1000)).toBe(true);
  });
  it('a right answer: every line, then the two lanes together', () => {
    const o = outcomeOf(CHAIN, slide, win);
    expect(o).toMatchObject({ ok: true, why: null, values: [0, 2, 15] });
    expect(o.mine).toBeCloseTo(0.7);
    expect(playOf(CHAIN, slide, win, o)).toEqual([{ line: 1 }, { line: 2 }, { line: 3 }, { line: 3, run: true }]);
    expect(runWords(S, CHAIN, slide, o, win)).toContain('la même vitesse');
  });
  it('the film stops at HIS first step that does not hold', () => {
    const his = { size: 1, time: 0, v: 15 };
    const o = outcomeOf(CHAIN, slide, his);
    expect(o).toMatchObject({ ok: false, why: 'size' });
    expect(playOf(CHAIN, slide, his, o)).toEqual([{ line: 1 }]);
    const late = { size: 0, time: 0, v: 15 };
    const o2 = outcomeOf(CHAIN, slide, late);
    expect(o2.why).toBe('time');
    expect(playOf(CHAIN, slide, late, o2)).toEqual([{ line: 1 }, { line: 2 }]);
    // going up, the duration is the first step
    const up = { time: 0, size: 1, v: 72 };
    expect(playOf(CHAIN, swim, up, outcomeOf(CHAIN, swim, up))).toEqual([{ line: 1 }]);
  });
  it('a wrong result runs beside the measure: ahead or behind', () => {
    const his = { size: 0, time: 2, v: 30 };
    const o = outcomeOf(CHAIN, slide, his);
    expect(o).toMatchObject({ ok: false, why: 'value', back: 108 });
    expect(o.mine).toBeGreaterThan(0.7);
    expect(holdTex(CHAIN, slide, o, his)).toContain('>');
    const slow = outcomeOf(CHAIN, slide, { ...his, v: 5 });
    expect(slow.mine).toBeLessThan(0.7);
    expect(slow.back).toBe(18);
  });
  it('a miss never says the answer', () => {
    const misses = [
      [slide, { size: 1, time: 2, v: 9 }, ['15', '3\\,600']],
      [slide, { size: 2, time: 2, v: 9 }, ['15', '1\\,000']],
      [slide, { size: 0, time: 0, v: 9 }, ['15', '3\\,600']],
      [slide, { size: 0, time: 2, v: 9 }, ['15']],
      [swim, { time: 2, size: 0, v: 9 }, ['72']],
    ];
    for (const [n, his, never] of misses) {
      const o = outcomeOf(CHAIN, n, his);
      expect(o.ok).toBe(false);
      const words = runWords(S, CHAIN, n, o, his);
      for (const x of never) expect(words).not.toContain(`$${x}$`);
      expect(words).not.toMatch(/faux/i);
      expect(rowTex(CHAIN, n, o, his)).toContain(numTex(his.v));
    }
  });
});

describe('convert — the board of a chain', () => {
  it('starts with what the quantity means', () => {
    expect(startTex(CHAIN, slide)).toContain('54\\,\\text{km}');
    expect(startTex(CHAIN, slide)).toContain('1\\,\\text{h}');
  });
  it('is written with HIS choices', () => {
    const lines = linesOf(CHAIN, slide, { size: 0, time: 2, v: 15 });
    expect(lines).toHaveLength(3);
    expect(lines[0]).toContain('54\\,000\\,\\text{m}');
    expect(lines[1]).toContain('3\\,600\\,\\text{s}');
    expect(lines[2]).toContain('\\dfrac{54\\,000\\,\\text{m}}{3\\,600\\,\\text{s}} = 15');
    expect(linesOf(CHAIN, slide, { size: 1, time: 2, v: 0 })[0]).toContain('0{,}054\\,\\text{m}');
    const up = linesOf(CHAIN, swim, { time: 2, size: 1, v: 72 });
    expect(up[0]).toContain('20 \\times 3\\,600 = 72\\,000\\,\\text{m}');
    expect(up[1]).toContain('72\\,\\text{km}');
    expect(linesOf(CHAIN, tap, { time: 0, v: 120 })).toHaveLength(2);
    expect(linesOf(CHAIN, big, { size: 0, v: 0 })).toHaveLength(2);
  });
  it('his steps hold, his result does not: the calculations are written, not worked', () => {
    const bare = linesOf(CHAIN, slide, { size: 0, time: 2, v: 30 }, true);
    expect(bare).toHaveLength(3);
    expect(bare.join(' ')).not.toContain('15');
    expect(bare.join(' ')).not.toContain('54\\,000');
    expect(bare[2]).toContain('\\neq 30');
    const up = linesOf(CHAIN, swim, { time: 2, size: 1, v: 9 }, true).join(' ');
    expect(up).not.toContain('72');
    expect(up).toContain('20 \\times 3\\,600');
    expect(linesOf(CHAIN, tap, { time: 0, v: 9 }, true).join(' ')).not.toContain('120');
    expect(linesOf(CHAIN, big, { size: 1, v: 9 }, true).join(' ')).not.toMatch(/= 3\\,\\text\{m\}/);
  });
  it('the formula line shows what he wrote, or dots', () => {
    expect(askTex(CHAIN, slide, startHis(CHAIN, slide))).toContain('\\ldots');
    expect(askTex(CHAIN, slide, { size: 0, time: 2, v: 15 })).toContain('15\\,\\text{m/s}');
  });
});

describe('convert — areas and volumes with powers of ten', () => {
  it('the exponent is the side’s, once per direction', () => {
    expect([sideExp(tiles), powerExp(tiles)]).toEqual([2, 4]);
    expect(powerExp(tank)).toBe(6);
    expect(powerExp(litres)).toBe(3);
    expect([fromUnit(tiles), toUnit(tiles)]).toEqual(['m²', 'cm²']);
    expect(toUnit(litres)).toBe('L');
    expect([fromUnit(back), toUnit(back)]).toEqual(['cm²', 'm²']);
  });
  it('a right answer writes the three lines', () => {
    const win = winOf(POWER, tiles);
    expect(win).toEqual({ op: 0, n: 4 });
    const o = outcomeOf(POWER, tiles, win);
    expect(o).toMatchObject({ ok: true, values: [0, 4] });
    expect(playOf(POWER, tiles, win, o)).toHaveLength(3);
    expect(linesOf(POWER, tiles, win)[2]).toContain('30\\,000\\,\\text{cm²}');
    expect(linesOf(POWER, litres, winOf(POWER, litres))[1]).toContain('\\text{L}');
    expect(holdTex(POWER, back, outcomeOf(POWER, back, winOf(POWER, back)), winOf(POWER, back))).toContain('0{,}04');
  });
  it('a miss stops before the fact, and never says the exponent', () => {
    const his = { op: 0, n: 2 };
    const o = outcomeOf(POWER, tiles, his);
    expect(o).toMatchObject({ ok: false, why: 'n' });
    expect(playOf(POWER, tiles, his, o)).toEqual([{ line: 1 }]);
    expect(runWords(S, POWER, tiles, o, his)).toContain('côté');
    expect(runWords(S, POWER, tiles, o, his)).not.toContain('10^{4}');
    const more = outcomeOf(POWER, tiles, { op: 0, n: 6 });
    expect(runWords(S, POWER, tiles, more, { op: 0, n: 6 })).toContain('trop de');
    const div = { op: 1, n: 4 };
    const o2 = outcomeOf(POWER, tiles, div);
    expect(o2.why).toBe('op');
    expect(playOf(POWER, tiles, div, o2)).toEqual([]);
    expect(runWords(S, POWER, tiles, o2, div)).toContain('Tu divises');
  });
});

describe('convert — his handles', () => {
  it('words start unsaid, numbers at 0, and a launch waits for them', () => {
    const his = startHis(CHAIN, slide);
    expect(his).toEqual({ size: -1, time: -1, v: 0 });
    expect(mustChoose(CHAIN, his)).toBeTruthy();
    expect(mustChoose(CHAIN, { size: 0, time: 0, v: 0 })).toBeTruthy();
    expect(mustChoose(CHAIN, { size: 0, time: 0, v: 3 })).toBeNull();
    expect(mustChoose(CHAIN, { time: 0, v: 3 })).toBeNull();
    expect(mustChoose(POWER, startHis(POWER, tiles))).toBeTruthy();
    expect(mustChoose(POWER, { op: 0, n: 0 })).toBeTruthy();
    expect(mustChoose(POWER, { op: 0, n: 2 })).toBeNull();
  });
  it('a handle keeps to its values', () => {
    const his = startHis(CHAIN, slide);
    expect(setHandle(CHAIN, his, 'size', 5)).toBe(his);
    expect(setHandle(CHAIN, his, 'size', 2).size).toBe(2);
    expect(setHandle(CHAIN, his, 'v', 12345).v).toBe(9999);
    expect(setHandle(POWER, { op: -1, n: 0 }, 'n', 40).n).toBe(12);
    expect(setHandle(CHAIN, startHis(CHAIN, tap), 'size', 0)).toEqual(startHis(CHAIN, tap));
  });
  it('numbers are written the French way', () => {
    expect(numText(54000)).toBe('54 000');
    expect(numTex(0.054)).toBe('0{,}054');
    expect(numText(15)).toBe('15');
  });
});

describe('convert — the check of a place', () => {
  const place = (kind, pool) => ({ goals: [{ kind, pool }] });
  it('accepts what the scene can play', () => {
    expect(() => checkConvert(place('chain', [slide, swim, pump, tap, big]))).not.toThrow();
    expect(() => checkConvert(place('power', [tiles, tank, litres, back]))).not.toThrow();
    expect(checkConvert(place('chain', [slide])).host).toBe('Le maître-nageur');
  });
  it('refuses the rest', () => {
    expect(() => checkConvert(place('other', [slide]))).toThrow(/kind/);
    expect(() => checkConvert(place('chain', [{ ...slide, v: 50 }]))).toThrow(/whole result/);
    expect(() => checkConvert(place('chain', [{ ...slide, to: ['L', 's'] }]))).toThrow(/one kind/);
    expect(() => checkConvert(place('chain', [{ ...slide, to: ['km', 'h'] }]))).toThrow(/a unit changes/);
    expect(() => checkConvert(place('chain', [slide, slide]))).toThrow(/dealt once/);
    expect(() => checkConvert(place('power', [{ ...tiles, small: 'm' }]))).toThrow(/big and a small/);
    expect(() => checkConvert(place('power', [{ ...tank, litre: true }]))).toThrow(/litre/);
    expect(() => checkConvert({ goals: [{ kind: 'chain', once: true, pool: [slide] }] })).toThrow(/another question/);
  });
});
