// « Vers le brevet — La notion de fonction »: the shape of the unit's content, its numbers re-computed here by hand,
// and the numbers of its manipulations (each wrong setting is told apart from the right one, never equal to it).
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { TRACK, UNIT } from './brevet';
import {
  KIOSK,
  LEVELS,
  PIPES,
  a,
  antecedentsOf,
  applyOp,
  flagVerdict,
  k,
  numTex,
  q,
  runBack,
  ticketsOf,
  tokensOf,
  undo,
  K_MAX,
  K_MIN,
} from './manips';
import { LESSON_CONFIG } from './lesson.config';

globalThis.window = globalThis.window ?? {};

describe('the revision of « La notion de fonction »', () => {
  it('has the unit’s three lessons, each with its manipulation, and a map that places them', () => {
    expect(UNIT.id).toBe(LESSON_CONFIG.unit);
    expect(UNIT.lessons.map((l) => l.id)).toEqual(['image', 'courbe', 'calcul']);
    for (const l of UNIT.lessons) {
      expect(typeof l.Manip, l.id).toBe('function');
      expect(UNIT.map.tiles[l.id], l.id).toBeTruthy();
      expect(l.words.length, l.id).toBe(3);
      for (const w of l.words) expect(w.d, w.w).not.toMatch(/\$/); // a word's sense is shown as plain text
    }
    for (const link of UNIT.map.links) expect(UNIT.links[link.id], link.id).toBeTruthy();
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
      expect(
        UNIT.lessons.some((l) => l.id === q.lesson),
        q.q,
      ).toBe(true);
    }
    expect(new Set(UNIT.quiz.map((q) => q.choices.findIndex((c) => c.ok))).size).toBe(3);
    for (const l of UNIT.lessons) expect(UNIT.quiz.filter((q) => q.lesson === l.id).length, l.id).toBe(3);
  });
  it('never the word « faux », never the reserved worked function 4x + 3, French spaces before « : »', () => {
    const all = JSON.stringify(UNIT, (key, v) => (typeof v === 'function' ? undefined : v));
    expect(all).not.toMatch(/faux/i);
    expect(all).not.toMatch(/4x \+ 3/);
    expect(all).not.toMatch(/ [:;?!]/); // fr() set the no-break spaces
    expect(all).not.toMatch(/'/);
    // KaTeX refuses a no-break space inside a formula: fr() must find no « : » or « ? » with a space inside one
    for (const m of all.matchAll(/\$([^$]*)\$/g)) expect(m[1], m[1]).not.toMatch(/[  ]/);
  });
  // the numbers the water park's text writes (`brevet.js` › `solved[0]`)
  const BUS = { perPupil: 12, coach: 150, x: 25, total: 534 };
  it('the water park: f(25) = 450, and 534 € is 32 pupils — each wrong option is another number', () => {
    const f = (x) => BUS.perPupil * x + BUS.coach;
    expect(f(BUS.x)).toBe(450);
    expect(BUS.perPupil * (BUS.x + BUS.coach)).toBe(2100); // the wrong order
    expect(BUS.perPupil + BUS.x + BUS.coach).toBe(187); // 12x read as 12 + x
    expect(BUS.total - BUS.coach).toBe(384);
    expect((BUS.total - BUS.coach) / BUS.perPupil).toBe(32);
    expect(f(32)).toBe(BUS.total);
    expect(Number.isInteger(BUS.total / BUS.perPupil - BUS.coach)).toBe(false); // the wrong undoing gives no pupil count
    const lines = UNIT.solved[0].lines.map((l) => l.t).join(' ');
    for (const n of ['450', '384', '32']) expect(lines).toContain(n);
  });
  it('the bike track: a(1) = 70, 100 has two antecedents 2 and 4, a(4) = 100 by calculation', () => {
    const alt = (x) => 10 * x * (6 - x) + 20;
    expect(alt(TRACK.image)).toBe(70);
    expect([0, 1, 2, 3, 4, 5, 6].filter((x) => alt(x) === TRACK.level)).toEqual([2, 4]);
    expect(alt(3)).toBe(110); // the top: 3 is not an antecedent of 100
    expect(10 * 4 * 6 - 4 + 20).toBe(256);
    expect(10 * 4 * (6 - 4 + 20)).toBe(880);
    expect(alt(TRACK.check)).toBe(TRACK.level);
    for (let x = 0; x <= 6; x += 0.5) expect(a(x)).toBe(alt(x));
    expect(Math.max(...[0, 1, 2, 3, 4, 5, 6].map(alt))).toBeLessThanOrEqual(120); // inside the picture
  });
  it('the quiz’s numbers hold', () => {
    expect(5 * 3 - 1).toBe(14);
    expect(5 * (3 - 1)).toBe(10);
    expect(53 - 1).toBe(52);
    expect(2 * 6 + 7).toBe(19);
    expect(2 * 19 + 7).toBe(45);
    expect((19 + 7) / 2).toBe(13);
    expect((20 + 8) / 4).toBe(7);
    expect(4 * 7 - 8).toBe(20);
    const p = (x) => (x - 2) * (x + 5);
    expect(p(2) === 0 && p(-5) === 0).toBe(true);
    expect(p(-2)).not.toBe(0);
    expect(p(5)).not.toBe(0);
    expect(p(0)).toBe(-10);
  });
});

describe('the three manipulations', () => {
  it('the kiosk k : x ↦ 3x + 2 — three different tickets, each wrong one from a known mistake', () => {
    for (const { x, target } of KIOSK) {
      expect(k(x)).toBe(3 * x + 2);
      const t = ticketsOf(x);
      expect(t.map((v) => v.kind)).toEqual(['right', 'order', 'glued']);
      expect(t[0].v).toBe(3 * x + 2);
      expect(t[1].v).toBe(3 * (x + 2));
      expect(t[2].v).toBe(30 + x + 2); // « 3 » glued in front of a one-digit x
      expect(new Set(t.map((v) => v.v)).size).toBe(3);
      // the target is reached by ONE whole number of hours in the stepper's range, not the ticket's x
      const hits = Array.from({ length: K_MAX - K_MIN + 1 }, (_, i) => K_MIN + i).filter((h) => 3 * h + 2 === target);
      expect(hits.length).toBe(1);
      expect(hits[0]).not.toBe(x);
    }
    expect(KIOSK.map((r) => (r.target - 2) / 3)).toEqual([8, 5]);
    // the lesson's example (k(10) = 32) gives away none of the rounds
    expect(KIOSK.some((r) => r.x === 10 || r.target === 32)).toBe(false);
  });
  it('the canteen queue q(t) = 2t(10 − t): each level has two antecedents, every verdict from HIS flags', () => {
    expect(Array.from({ length: 11 }, (_, t) => q(t))).toEqual([0, 18, 32, 42, 48, 50, 48, 42, 32, 18, 0]);
    expect(antecedentsOf(42)).toEqual([3, 7]);
    expect(antecedentsOf(32)).toEqual([2, 8]);
    for (const y of LEVELS) {
      const [t1, t2] = antecedentsOf(y);
      expect(flagVerdict(y, [])).toEqual({ kind: 'none' });
      expect(flagVerdict(y, [t1]).kind).toBe('missing');
      expect(flagVerdict(y, [t2, t1]).kind).toBe('right');
      expect(flagVerdict(y, [t1, 5])).toEqual({ kind: 'wrong', t: 5, v: 50 });
    }
    expect(q(5)).toBe(50); // the lesson's example: not a level of the manipulation
    expect(LEVELS).not.toContain(50);
  });
  it('the return pipe: of the twelve ways to fill it, only « undo the last first » passes the check', () => {
    expect(undo(['times', 3])).toEqual(['div', 3]);
    expect(undo(['minus', 3])).toEqual(['plus', 3]);
    const answers = [6, 7];
    PIPES.forEach((pipe, n) => {
      const tokens = tokensOf(pipe);
      expect(new Set(tokens.map((t) => t.join())).size).toBe(4);
      const passing = [];
      for (let i = 0; i < 4; i += 1)
        for (let j = 0; j < 4; j += 1) {
          if (i === j) continue;
          const res = runBack(pipe, [tokens[i], tokens[j]]);
          if (res.ok) passing.push([tokens[i], tokens[j], res.x]);
        }
      const [[, a1], [, b1]] = pipe.ops;
      expect(passing.length).toBe(1);
      expect(passing[0][2]).toBe(answers[n]);
      // the passing pair: the undoing of the LAST operation first
      expect(passing[0][0]).toEqual(undo(pipe.ops[1]));
      expect(passing[0][1]).toEqual(undo(pipe.ops[0]));
      expect(a1 * answers[n] + (pipe.ops[1][0] === 'plus' ? b1 : -b1)).toBe(pipe.target);
    });
    // the wrong order of k gives x ≈ 4,67 and a check of 16
    const wrong = runBack(PIPES[0], [
      ['div', 3],
      ['minus', 2],
    ]);
    expect(numTex(wrong.x)).toEqual({ exact: false, tex: '4{,}67' });
    expect(numTex(wrong.out)).toEqual({ exact: true, tex: '16' });
    expect(applyOp(['div', 4], 10)).toBe(2.5);
    expect(numTex(2.5).tex).toBe('2{,}5');
  });
  it('each board draws its first state: the formula line on top, his keys, no answer shown', () => {
    const html = (Manip) => renderToString(createElement(Manip, { tell: () => {}, win: () => {}, theme: 'light' }));
    const [kiosk, curve, pipe] = UNIT.lessons.map((l) => html(l.Manip));
    expect(kiosk).toContain('nf-sign');
    expect((kiosk.match(/data-nf-ticket=/g) || []).length).toBe(3);
    expect(kiosk).toContain('data-nf-out=""'); // no ticket printed before he chooses
    expect(curve).toContain('data-nf-cursor="0"');
    expect(curve).toContain('data-nf-flags=""');
    expect((pipe.match(/data-nf-token=/g) || []).length).toBe(4);
    expect((pipe.match(/data-nf-slot=/g) || []).length).toBe(2);
    for (const h of [kiosk, curve, pipe]) expect(h.indexOf('nf-sign')).toBeLessThan(h.indexOf('vb-keys'));
  });
});
