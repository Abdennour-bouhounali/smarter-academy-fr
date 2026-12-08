// « Vers le brevet — Fonctions linéaires et affines »: the shape of the unit's content, its numbers re-computed here by
// hand, and the numbers of its manipulations (each wrong setting is told apart from the right one, never equal to it).
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { UNIT } from './brevet';
import {
  A_MAX,
  A_MIN,
  A_STEP,
  HIKE,
  HIS_A,
  HIS_B,
  LIFTS,
  MACHINES,
  ORIGIN,
  TANKS,
  T_MAX,
  affTex,
  at,
  coefsOf,
  liftVerdict,
  meetVerdict,
  num,
  originVerdict,
  ratesOf,
  segOf,
} from './manips';
import { LESSON_CONFIG } from './lesson.config';

globalThis.window = globalThis.window ?? {};
const IDS = ['lineaire', 'affine', 'pourcentage', 'modeliser'];
/** x counted y times, by additions only. */
const times = (x, y) => {
  let v = 0;
  for (let k = 0; k < y; k += 1) v += x;
  return v;
};

describe('the revision of « Fonctions linéaires et affines »', () => {
  it('has the unit’s four lessons, each with its manipulation, and a map that places them', () => {
    expect(UNIT.id).toBe(LESSON_CONFIG.unit);
    expect(UNIT.lessons.map((l) => l.id)).toEqual(IDS);
    expect(LESSON_CONFIG.priorKnowledge).toHaveLength(IDS.length);
    for (const l of UNIT.lessons) {
      expect(typeof l.Manip, l.id).toBe('function');
      expect(UNIT.map.tiles[l.id], l.id).toBeTruthy();
      expect(l.words.length, l.id).toBe(3);
      for (const w of l.words) expect(w.d, w.w).not.toMatch(/\$/); // a word's sense is shown as plain text
    }
    for (const link of UNIT.map.links) {
      expect(UNIT.links[link.id], link.id).toBeTruthy();
      link.id.split('-').forEach((id) => expect(IDS, link.id).toContain(id));
    }
    expect(new Set([...Object.values(UNIT.map.tiles), UNIT.map.then].map((p) => `${p.left} ${p.top}`)).size).toBe(5);
  });
  it('a solved line and a quiz question have ONE right option, never always at the same place', () => {
    const places = [];
    for (const ex of UNIT.solved) {
      if (ex.picture.steps) expect(ex.picture.steps.length).toBe(ex.lines.length);
      for (const l of ex.lines) {
        expect(l.options.filter((o) => o.ok).length, l.tag).toBe(1);
        expect(new Set(l.options.map((o) => o.t)).size, l.tag).toBe(3);
        for (const o of l.options) expect(o.t.length, o.t).toBeLessThanOrEqual(32);
        places.push(l.options.findIndex((o) => o.ok));
      }
    }
    expect(new Set(places).size).toBe(3);
    for (const q of UNIT.quiz) {
      expect(q.choices.filter((c) => c.ok).length, q.q).toBe(1);
      expect(new Set(q.choices.map((c) => c.t)).size, q.q).toBe(3);
      expect(IDS, q.q).toContain(q.lesson);
    }
    expect(new Set(UNIT.quiz.map((q) => q.choices.findIndex((c) => c.ok))).size).toBe(3);
    for (const l of UNIT.lessons) expect(UNIT.quiz.filter((q) => q.lesson === l.id).length, l.id).toBe(3);
  });
  it('never the word « faux », no money, French spaces before « : »', () => {
    const all = JSON.stringify(UNIT, (key, v) => (typeof v === 'function' ? undefined : v));
    expect(all).not.toMatch(/faux/i);
    expect(all).not.toMatch(/€|euro|prix/i);
    expect(all).not.toMatch(/ [:;?!]/); // fr() set the no-break spaces
    expect(all).not.toMatch(/'/);
    // KaTeX refuses a no-break space inside a formula: fr() must find no « : » or « ? » with a space inside one
    for (const m of all.matchAll(/\$([^$]*)\$/g)) expect(m[1], m[1]).not.toMatch(/[  ]/);
  });
  // the numbers the basin's text writes (`brevet.js` › `solved[0]`)
  const BASIN = { flow: 15, start: 60, x: 8, total: 300, up: 20 };
  it('the basin: v(8) = 180, 300 L after 16 minutes, 20 % more is 18 L a minute — each wrong option is another number', () => {
    const v = (x) => times(BASIN.flow, x) + BASIN.start;
    const [, image, back, rate] = UNIT.solved[0].lines;
    expect(UNIT.solved[0].text).toContain('15x + 60');
    expect(v(BASIN.x)).toBe(180);
    expect(image.options.find((o) => o.ok).t).toContain('180');
    expect(image.options.filter((o) => !o.ok).map((o) => o.t.split('= ')[1].replace(/\D/g, ''))).toEqual(
      expect.arrayContaining([
        String(BASIN.flow * (BASIN.x + BASIN.start)),
        String(BASIN.flow + BASIN.x + BASIN.start),
      ]),
    );
    let minutes = 0;
    while (v(minutes) < BASIN.total) minutes += 1;
    expect([minutes, v(minutes)]).toEqual([16, 300]);
    expect(back.options.find((o) => o.ok).t).toContain('x = 16');
    // one percent of the flow at a time
    let hundredths = BASIN.flow * 100;
    for (let k = 0; k < BASIN.up; k += 1) hundredths += BASIN.flow;
    expect(hundredths / 100).toBe(18);
    expect(rate.options.find((o) => o.ok).t).toContain('= 18');
  });
  it('the two hikers: f(x) = 4x and g(x) = 2x + 6 meet after 3 h, 12 km from the village', () => {
    expect([HIKE.f, HIKE.g]).toEqual([
      [4, 0],
      [2, 6],
    ]);
    const meets = [0, 1, 2, 3, 4, 5].filter((x) => times(4, x) === times(2, x) + 6);
    expect(meets).toEqual([HIKE.meet]);
    expect(at(HIKE.f, HIKE.meet)).toBe(12);
    const [nature, read, calc, answer] = UNIT.solved[1].lines;
    expect(nature.options.find((o) => o.ok).t).toMatch(/^f/);
    expect(read.options.find((o) => o.ok).t).toContain('3 h');
    expect(calc.options.find((o) => o.ok).t).toContain('x = 3');
    expect(answer.options.find((o) => o.ok).t).toContain('12 km');
  });
  it('the quiz’s numbers hold', () => {
    const right = UNIT.quiz.map((q) => q.choices.find((c) => c.ok).t);
    expect(right[0]).toBe(String(times(7, 6)));
    expect(right[2]).toBe('2,5');
    expect(times(2.5, 4)).toBe(10);
    expect(right[3]).toBe('5');
    expect(right[5]).toContain('5x + 2');
    expect(right[6]).toBe('1,15');
    expect(right[7]).toBe('0,7');
    expect(right[8]).toContain('4');
    expect(right[9]).toBe('2x + 10');
  });

  // ── the manipulations
  it('writes a number and a function the French way', () => {
    expect(num(2.5)).toBe('2{,}5');
    expect(num(0.92)).toBe('0{,}92');
    expect(affTex(4, 0)).toBe('4x');
    expect(affTex(1, 8)).toBe('x + 8');
    expect(affTex(-1, 9)).toBe('-x + 9');
    expect(affTex(2, -3)).toBe('2x - 3');
    expect(affTex(0, 5)).toBe('5');
  });
  it('a line is cut to the box of its graph', () => {
    expect(segOf(4, 0, 6, 24)).toEqual([
      [0, 0],
      [6, 24],
    ]);
    expect(segOf(6, 0, 6, 24)).toEqual([
      [0, 0],
      [4, 24],
    ]);
    expect(segOf(-1, 9, 6, 16)).toEqual([
      [0, 9],
      [6, 3],
    ]);
    expect(segOf(-3, 0, 6, 16)).toBeNull();
    expect(segOf(0, 5, 6, 16)).toEqual([
      [0, 5],
      [6, 5],
    ]);
  });
  it('the line through the origin: ONE coefficient of the stepper passes through the point', () => {
    const steps = [];
    for (let a = A_MIN; a <= A_MAX; a += A_STEP) steps.push(a);
    ORIGIN.forEach((p) => {
      const right = steps.filter((a) => originVerdict(p, a).kind === 'right');
      expect(right, p.say).toEqual([p.y / p.x]);
      expect(right[0], 'never where the stepper starts').not.toBe(1);
      steps
        .filter((a) => a !== right[0])
        .forEach((a) => {
          const v = originVerdict(p, a);
          expect(v.kind).toBe('off');
          expect(v.at, `${a}`).not.toBe(p.y);
        });
      expect(p.say).toContain(`$${p.y}$`);
      expect(p.say).toContain(`$${p.x}$`);
    });
    expect(ORIGIN.map((p) => p.y / p.x)).toEqual([4, 2.5]);
  });
  it('the lift: the start is judged first, then the slope; one line goes up, the other down', () => {
    expect(LIFTS.map((l) => Math.sign(l.a))).toEqual([1, -1]);
    LIFTS.forEach((lift) => {
      let right = 0;
      for (let a = HIS_A[0]; a <= HIS_A[1]; a += 1)
        for (let b = HIS_B[0]; b <= HIS_B[1]; b += 1) {
          const v = liftVerdict(lift, { a, b }).kind;
          if (b !== lift.b) expect(v).toBe('start');
          else if (a !== lift.a) expect(v).toBe('slope');
          else right += 1;
        }
      expect(right).toBe(1);
      expect(liftVerdict(lift, { a: 1, b: 0 }).kind, 'never where his line starts').not.toBe('right');
      expect(segOf(lift.a, lift.b, 6, 16)).toEqual([
        [0, lift.b],
        [6, lift.a * 6 + lift.b],
      ]);
    });
  });
  it('the machine: three different multipliers, three different labels, each wrong one from a known slip', () => {
    expect(coefsOf(30).map((o) => [o.kind, o.c])).toEqual([
      ['right', 130],
      ['part', 30],
      ['comma', 103],
    ]);
    expect(coefsOf(-8).map((o) => [o.kind, o.c])).toEqual([
      ['right', 92],
      ['part', 8],
      ['comma', 20],
    ]);
    expect(ratesOf(85).map((o) => [o.kind, o.t])).toEqual([
      ['right', -15],
      ['rest', -85],
      ['sign', 15],
    ]);
    expect(ratesOf(106).map((o) => [o.kind, o.t])).toEqual([
      ['right', 6],
      ['whole', 106],
      ['tens', 60],
    ]);
    MACHINES.forEach((m) => {
      expect(new Set(coefsOf(m.t).map((o) => o.c)).size).toBe(3);
      expect(new Set(ratesOf(m.c).map((o) => o.t)).size).toBe(3);
      // one hundredth of the poster per percent
      let c = 100;
      for (let k = 0; k < Math.abs(m.t); k += 1) c += Math.sign(m.t);
      expect(coefsOf(m.t)[0].c).toBe(c);
    });
    expect(MACHINES.map((m) => Math.sign(m.t) * Math.sign(m.c - 100))).toEqual([-1, -1]); // each round: both ways
  });
  it('the two tanks: ONE minute of the cursor where they hold as much', () => {
    TANKS.forEach((k) => {
      const xs = Array.from({ length: T_MAX + 1 }, (_, x) => x);
      const meets = xs.filter((x) => times(k.f[0], x) + k.f[1] === times(k.g[0], x) + k.g[1]);
      expect(meets).toHaveLength(1);
      expect(meets[0]).toBeGreaterThan(0);
      xs.forEach((x) => expect(meetVerdict(k, x).kind).toBe(x === meets[0] ? 'right' : 'apart'));
      const off = meetVerdict(k, 0);
      expect([off.fa, off.gb]).toEqual([k.f[1], k.g[1]]);
      expect(at(k.f, T_MAX)).toBeLessThanOrEqual(24);
    });
    expect(TANKS.map((k) => [0, 1, 2, 3, 4, 5, 6, 7, 8].find((x) => meetVerdict(k, x).kind === 'right'))).toEqual([
      4, 5,
    ]);
  });
  it('each board draws its first state: the formula line on top, his keys, no answer shown', () => {
    const html = (Manip) => renderToString(createElement(Manip, { tell: () => {}, win: () => {}, theme: 'light' }));
    const [origin, lift, percent, tanks] = UNIT.lessons.map((l) => html(l.Manip));
    expect(origin).toContain('data-fl-a="1"');
    expect(origin).toContain('data-fl-verdict=""');
    expect(lift).toContain('data-fl-his="1,0"');
    expect((lift.match(/data-fl-key=/g) || []).length).toBe(5);
    expect((percent.match(/data-fl-pick=/g) || []).length).toBe(3);
    expect(percent).toContain('data-fl-out=""'); // nothing printed before he chooses
    expect(tanks).toContain('data-fl-cursor="0"');
    for (const h of [origin, lift, percent, tanks]) {
      expect(h).toContain('fl-sign');
      expect(h.indexOf('fl-sign')).toBeLessThan(h.indexOf('vb-keys'));
      expect(h).not.toContain('is-ok');
    }
  });
});
