// « Vers le brevet — Trigonométrie »: the shape of the unit's content, its numbers re-computed here by hand, and the
// numbers of its manipulations (each wrong setting is told apart from the right one, never equal to it).
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { UNIT } from './brevet';
import {
  BRIDGE,
  BridgePicture,
  DIAL,
  LIFT,
  LINES,
  LiftPicture,
  PAIR,
  ROUNDS,
  SIDES,
  SLOPES,
  TASKS,
  angleVerdict,
  calcVerdict,
  lineOf,
  num,
  num1,
  resultOf,
  roleOf,
  sideOf,
  sidesVerdict,
  valueOf,
} from './manips';
import { LESSON_CONFIG } from './lesson.config';

globalThis.window = globalThis.window ?? {};
const IDS = ['lignes', 'angle', 'resoudre'];
const right = (options) => options.find((o) => o.ok).t;
const wrongs = (options) => options.filter((o) => !o.ok).map((o) => o.t);
const deg = (r) => (r * 180) / Math.PI;
const rad = (a) => (a * Math.PI) / 180;
/** A decimal the way an option writes it. */
const fr1 = (v) => String(Math.round(v * 10) / 10).replace('.', ',');

describe('the revision of « Trigonométrie »', () => {
  it('has the unit’s three lessons, each with its manipulation, and a map that places them', () => {
    expect(UNIT.id).toBe(LESSON_CONFIG.unit);
    expect(UNIT.lessons.map((l) => l.id)).toEqual(IDS);
    expect(LESSON_CONFIG.priorKnowledge).toHaveLength(IDS.length);
    for (const l of UNIT.lessons) {
      expect(typeof l.Manip, l.id).toBe('function');
      expect(UNIT.map.tiles[l.id], l.id).toBeTruthy();
      expect(l.words.length, l.id).toBe(3);
      for (const w of l.words) expect(w.d, w.w).not.toMatch(/\$/); // a word's sense is shown as plain text
    }
    expect(new Set(UNIT.lessons.map((l) => l.Manip)).size).toBe(IDS.length);
    for (const link of UNIT.map.links) {
      expect(UNIT.links[link.id], link.id).toBeTruthy();
      link.id.split('-').forEach((id) => expect(IDS, link.id).toContain(id));
    }
    expect(Object.keys(UNIT.links).sort()).toEqual(UNIT.map.links.map((l) => l.id).sort());
    // three tiles and the box of what comes next: four different places
    expect(new Set([...Object.values(UNIT.map.tiles), UNIT.map.then].map((p) => `${p.left} ${p.top}`)).size).toBe(4);
  });
  it('a solved line and a quiz question have ONE right option, never always at the same place', () => {
    const places = [];
    for (const ex of UNIT.solved) {
      expect(typeof ex.picture.draw).toBe('function');
      expect(ex.lines).toHaveLength(4);
      for (const l of ex.lines) {
        expect(l.options.filter((o) => o.ok).length, l.tag).toBe(1);
        expect(new Set(l.options.map((o) => o.t)).size, l.tag).toBe(3);
        for (const o of l.options) expect(o.t.length, o.t).toBeLessThanOrEqual(32);
        for (const o of l.options.filter((x) => !x.ok)) expect(o.why, o.t).toBeTruthy();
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
  it('never the word « faux », no money, no bet, French spaces before « : »', () => {
    const all = JSON.stringify(UNIT, (key, v) => (typeof v === 'function' ? undefined : v));
    expect(all).not.toMatch(/faux/i);
    expect(all).not.toMatch(/€|euro|prix|loterie|\bpari\b|\bmise\b/i);
    expect(all).not.toMatch(/ [:;?!]/); // fr() set the no-break spaces
    expect(all).not.toMatch(/'/);
    expect(all).not.toMatch(/\\leq(?!slant)|\\geq(?!slant)/);
    // KaTeX refuses a no-break space inside a formula: fr() must find no « : » or « ? » with a space inside one
    for (const m of all.matchAll(/\$([^$]*)\$/g)) expect(m[1], m[1]).not.toMatch(/[  ]/);
  });
  it('the footbridge: sin 30°, a height of 4 m, a distance of 6,9 m, the other angle 60°', () => {
    const ex = UNIT.solved[0];
    const [quotient, height, ground, other] = ex.lines;
    expect(ex.text).toContain(`${BRIDGE.hyp} m`);
    expect(ex.text).toContain(`${BRIDGE.a}°`);
    // BC is opposite the angle at A, AC is the hypotenuse: the sine
    expect(right(quotient.options)).toBe(`sin ${BRIDGE.a}° = BC ÷ AC`);
    expect(wrongs(quotient.options).sort()).toEqual([`cos ${BRIDGE.a}° = BC ÷ AC`, `tan ${BRIDGE.a}° = BC ÷ AC`]);
    const bc = BRIDGE.hyp * Math.sin(rad(BRIDGE.a));
    expect(bc).toBeCloseTo(4, 10);
    expect(right(height.options)).toBe(`BC = ${BRIDGE.hyp} × sin ${BRIDGE.a}° = 4 m`);
    // the two slips: dividing by the sine, multiplying by the angle
    expect(BRIDGE.hyp / Math.sin(rad(BRIDGE.a))).toBeCloseTo(16, 10);
    expect(wrongs(height.options).sort()).toEqual(
      [
        `BC = ${BRIDGE.hyp} ÷ sin ${BRIDGE.a}° = 16 m`,
        `BC = ${BRIDGE.hyp} × ${BRIDGE.a} = ${BRIDGE.hyp * BRIDGE.a} m`,
      ].sort(),
    );
    const ab = BRIDGE.hyp * Math.cos(rad(BRIDGE.a));
    expect(fr1(ab)).toBe('6,9');
    expect(right(ground.options)).toBe(`AB = ${BRIDGE.hyp} × cos ${BRIDGE.a}° ≈ ${fr1(ab)} m`);
    expect(wrongs(ground.options)).toContain(
      `AB = ${BRIDGE.hyp} × tan ${BRIDGE.a}° ≈ ${fr1(BRIDGE.hyp * Math.tan(rad(BRIDGE.a)))} m`,
    );
    expect(wrongs(ground.options)).toContain(`AB = ${BRIDGE.hyp} − 4 = ${BRIDGE.hyp - 4} m`);
    // Pythagoras holds on the exact values
    expect(Math.hypot(ab, bc)).toBeCloseTo(BRIDGE.hyp, 10);
    expect(right(other.options)).toBe(`90° − ${BRIDGE.a}° = ${90 - BRIDGE.a}°`);
    expect(wrongs(other.options)).toContain(`180° − ${BRIDGE.a}° = ${180 - BRIDGE.a}°`);
    expect(other.t).toContain(`${90 - BRIDGE.a}°`);
  });
  it('the chairlift: a height of 50 m, an angle of 23°, sin 30° in the second triangle, a run of 100 m', () => {
    const ex = UNIT.solved[1];
    const [height, angle, quotient, run] = ex.lines;
    expect(ex.text).toContain(`${LIFT.cable} m`);
    expect(ex.text).toContain(`${LIFT.ground} m`);
    expect(ex.text).toContain(`${LIFT.slope}°`);
    const bc = Math.sqrt(LIFT.cable ** 2 - LIFT.ground ** 2);
    expect(Math.round(bc) ** 2).toBe(LIFT.cable ** 2 - LIFT.ground ** 2);
    expect(Math.round(bc)).toBe(50);
    expect(right(height.options)).toBe(`√(${LIFT.cable}² − ${LIFT.ground}²) = 50 m`);
    expect(height.t).toContain(`√${LIFT.cable ** 2 - LIFT.ground ** 2}`);
    expect(wrongs(height.options).sort()).toEqual(
      [
        `√(${LIFT.cable}² + ${LIFT.ground}²) ≈ ${Math.round(Math.hypot(LIFT.cable, LIFT.ground))} m`,
        `${LIFT.cable} − ${LIFT.ground} = ${LIFT.cable - LIFT.ground} m`,
      ].sort(),
    );
    const a = deg(Math.acos(LIFT.ground / LIFT.cable));
    expect(Math.round(a)).toBe(23);
    expect(Math.abs(a - Math.round(a)), 'far from a half: the rounding is safe').toBeLessThan(0.45);
    expect(right(angle.options)).toBe(`arccos(${LIFT.ground} ÷ ${LIFT.cable}) ≈ 23°`);
    // the slip of the opposite side gives the OTHER acute angle
    expect(wrongs(angle.options)).toContain(
      `arcsin(${LIFT.ground} ÷ ${LIFT.cable}) ≈ ${Math.round(deg(Math.asin(LIFT.ground / LIFT.cable)))}°`,
    );
    expect(Math.round(deg(Math.asin(LIFT.ground / LIFT.cable)))).toBe(67);
    // the slip of the direct key: the cosine of less than one degree
    expect(Math.round(Math.cos(rad(LIFT.ground / LIFT.cable)))).toBe(1);
    expect(wrongs(angle.options)).toContain(`cos(${LIFT.ground} ÷ ${LIFT.cable}) ≈ 1`);
    expect(right(quotient.options)).toBe(`sin ${LIFT.slope}° = BC ÷ CD`);
    const cd = bc / Math.sin(rad(LIFT.slope));
    expect(cd).toBeCloseTo(100, 9);
    expect(right(run.options)).toBe(`CD = 50 ÷ sin ${LIFT.slope}° = 100 m`);
    expect(wrongs(run.options).sort()).toEqual(
      [
        `CD = 50 × sin ${LIFT.slope}° = ${Math.round(bc * Math.sin(rad(LIFT.slope)))} m`,
        `CD = 50 ÷ ${LIFT.slope} ≈ ${fr1(bc / LIFT.slope)} m`,
      ].sort(),
    );
  });
  it('the quiz’s numbers hold', () => {
    const ok = UNIT.quiz.map((q) => q.choices.find((c) => c.ok).t);
    expect(ok[0]).toBe('côté adjacent ÷ hypoténuse');
    expect(ok[1]).toBe(`le côté ${sideOf('opp', 'A')}`);
    expect(ok[1]).toBe('le côté BC');
    expect(ok[2]).toContain('entre 0 et 1');
    expect(ok[3]).toBe('arccos(0,5)');
    expect(deg(Math.acos(0.5))).toBeCloseTo(60, 9);
    expect(UNIT.quiz[3].why).toContain('60^\\circ');
    expect(ok[4]).toBe(`${Math.round(deg(Math.atan(3 / 3)))}°`);
    expect(ok[5]).toBe('son sinus');
    expect(lineOf('opp', 'hyp')).toBe('sin');
    expect(ok[6]).toContain('Pythagore');
    expect(ok[7]).toBe(`${90 - 35}°`);
    expect(ok[8]).toBe(`${10 * 0.5} cm`);
  });
  it('the examples of the three cards hold', () => {
    expect(Math.round(10 * Math.cos(rad(37)))).toBe(8);
    expect(UNIT.lessons[0].example).toContain('\\approx 8$');
    expect(Math.round(deg(Math.asin(3 / 5)))).toBe(37);
    expect(UNIT.lessons[1].example).toContain('\\approx 37^\\circ');
    expect(Math.hypot(6, 8)).toBe(10);
    expect(Math.round(deg(Math.atan(8 / 6)))).toBe(53);
    expect(UNIT.lessons[2].example).toContain('\\approx 53^\\circ');
    expect(UNIT.lessons[2].example).toContain(`\\sqrt{${6 ** 2 + 8 ** 2}} = 10$`);
  });

  // ── the manipulations
  it('writes a number the French way', () => {
    expect(num(0.5)).toBe('0{,}5');
    expect(num(0.4226)).toBe('0{,}42');
    expect(num1(9.642)).toBe('9{,}6');
    expect(num1(11)).toBe('11');
  });
  it('a side’s role follows the angle looked at, and each line compares its own two roles', () => {
    expect(SIDES.map((s) => roleOf(s, 'A'))).toEqual(['adj', 'opp', 'hyp']);
    expect(SIDES.map((s) => roleOf(s, 'C'))).toEqual(['opp', 'adj', 'hyp']);
    expect(lineOf('adj', 'hyp')).toBe('cos');
    expect(lineOf('hyp', 'opp')).toBe('sin');
    expect(lineOf('adj', 'opp')).toBe('tan');
    expect(lineOf('hyp', 'hyp')).toBeUndefined();
    for (const l of LINES) expect(lineOf(...PAIR[l]), l).toBe(l);
  });
  it('the sides: ONE pair is right; no side, one side, three sides, the pair of another line have their verdict', () => {
    expect(new Set(ROUNDS.map((r) => r.line)).size, 'the three lines are asked').toBe(3);
    expect(new Set(ROUNDS.map((r) => r.at)).size, 'both acute angles are looked at').toBe(2);
    const pairs = [
      ['AB', 'BC'],
      ['AB', 'AC'],
      ['BC', 'AC'],
    ];
    ROUNDS.forEach((r) => {
      expect(sidesVerdict(r, [])).toEqual({ kind: 'count', n: 0 });
      expect(sidesVerdict(r, ['AB'])).toEqual({ kind: 'count', n: 1 });
      expect(sidesVerdict(r, SIDES)).toEqual({ kind: 'count', n: 3 });
      const rights = pairs.filter((p) => sidesVerdict(r, p).kind === 'right');
      expect(rights).toHaveLength(1);
      // re-computed: the pair that holds the line's two roles
      const mine = pairs.find((p) => PAIR[r.line].every((role) => p.some((s) => roleOf(s, r.at) === role)));
      expect(rights[0]).toEqual(mine);
      expect(sidesVerdict(r, [...mine].reverse()).kind, 'the order of his touches does not matter').toBe('right');
      for (const p of pairs.filter((x) => x !== mine)) {
        const v = sidesVerdict(r, p);
        expect(v.kind).toBe('other');
        expect(v.line, 'the board names the line of HIS pair').not.toBe(r.line);
        expect(LINES).toContain(v.line);
      }
    });
  });
  it('the angle: ONE setting of the dial gives the quotient, never where the dial starts', () => {
    const found = SLOPES.map((s) => {
      const rights = [];
      for (let a = DIAL.min; a <= DIAL.max; a += DIAL.step) {
        const v = angleVerdict(s, a);
        if (v.kind === 'right') rights.push(a);
        else expect(v.more, `${s.line} ${a}`).toBe(valueOf(s.line, a) > s.top / s.bottom);
      }
      expect(rights, s.line).toHaveLength(1);
      expect(rights[0]).not.toBe(DIAL.start);
      // re-computed with the inverse key
      const inverse = { cos: Math.acos, sin: Math.asin, tan: Math.atan }[s.line];
      expect(deg(inverse(s.top / s.bottom))).toBeCloseTo(rights[0], 9);
      // the two lengths are those of the line's two sides: a height under a longer hypotenuse, or two legs
      if (s.line !== 'tan') expect(s.top).toBeLessThan(s.bottom);
      expect(s.say).toContain(`$${s.top}$ m`);
      expect(s.say).toContain(`$${s.bottom}$ m`);
      return rights[0];
    });
    expect(found).toEqual([30, 45, 60]);
    expect(new Set(SLOPES.map((s) => s.line)).size).toBe(3);
    expect((DIAL.start - DIAL.min) % DIAL.step).toBe(0);
  });
  it('the calculation: ONE line and ONE operation are right; a wrong operation gives an impossible length', () => {
    const answers = TASKS.map((t) => {
      const rights = [];
      for (const line of LINES)
        for (const op of [0, 1]) {
          const v = calcVerdict(t, line, op);
          if (v.kind === 'right') rights.push([line, op]);
          // a wrong line is told first, whatever the operation
          else expect(v.kind).toBe(line === lineOf(t.known, t.ask) ? 'op' : 'line');
        }
      expect(rights).toHaveLength(1);
      const [line, op] = rights[0];
      expect([line, op], 'never the first setting').not.toEqual([LINES[0], 0]);
      // re-computed from the triangle: the three lengths for the angle, from the known one
      const hyp = t.known === 'hyp' ? t.len : t.len / (t.known === 'adj' ? Math.cos(rad(t.a)) : Math.sin(rad(t.a)));
      const all = { hyp, adj: hyp * Math.cos(rad(t.a)), opp: hyp * Math.sin(rad(t.a)) };
      expect(resultOf(t, line, op)).toBeCloseTo(all[t.ask], 9);
      // the other operation on the right line: a leg longer than the hypotenuse, or a hypotenuse shorter than a leg
      const slip = resultOf(t, line, 1 - op);
      if (t.ask === 'hyp') expect(slip).toBeLessThan(t.len);
      else expect(slip).toBeGreaterThan(t.len);
      // the tenth shown is far from a half
      const tenths = all[t.ask] * 10;
      expect(Math.abs(tenths - Math.round(tenths))).toBeLessThan(0.45);
      expect(t.say).toContain(`$${t.len}$ m`);
      expect(t.say).toContain(`$${t.a}^\\circ$`);
      return num1(all[t.ask]);
    });
    expect(answers).toEqual(['9{,}6', '11']);
    // one task multiplies, the other divides; both hold the hypotenuse (the size of the result tells a wrong operation)
    expect(TASKS.map((t) => [t.known, t.ask].includes('hyp'))).toEqual([true, true]);
    expect(new Set(TASKS.map((t) => t.ask === 'hyp')).size).toBe(2);
  });
  it('each board draws its first state: the formula line on top, his keys, no answer shown', () => {
    const html = (Manip) => renderToString(createElement(Manip, { tell: () => {}, win: () => {}, theme: 'light' }));
    const [sides, angle, calc] = UNIT.lessons.map((l) => html(l.Manip));
    expect(sides).toContain('data-tg-lit=""');
    expect(sides).toContain('data-tg-at="A"');
    expect(sides).not.toContain('is-lit');
    expect((sides.match(/data-tg-key=/g) || []).length).toBe(4);
    expect((sides.match(/class="tg-hit"/g) || []).length).toBe(3);
    expect(angle).toContain(`data-tg-his="${DIAL.start}"`);
    expect((angle.match(/data-tg-key=/g) || []).length).toBe(3);
    expect(calc).toContain('data-tg-line="cos"');
    expect(calc).toContain('data-tg-op="0"');
    expect((calc.match(/data-tg-key=/g) || []).length).toBe(3);
    expect(calc, 'the side asked shows a question mark, not its length').toContain('>?</text>');
    for (const h of [sides, angle, calc]) {
      expect(h).toContain('tg-sign');
      expect(h.indexOf('tg-sign')).toBeLessThan(h.indexOf('vb-keys'));
      expect(h).toContain('data-tg-verdict=""');
      expect(h).not.toContain('is-ok');
    }
  });
  it('the pictures of the solved exercises follow the lines written', () => {
    const lit = (h) => (h.match(/tg-side is-lit/g) || []).length;
    const notes = (h) => [...h.matchAll(/data-tg-note="(\w+)"/g)].map((m) => m[1]);
    const bridge = (shown) => renderToString(createElement(BridgePicture, { shown }));
    expect([0, 1, 2, 3, 4].map((n) => lit(bridge(n)))).toEqual([0, 2, 2, 3, 3]);
    expect([0, 1, 2, 3, 4].map((n) => notes(bridge(n)))).toEqual([[], [], ['bc'], ['bc', 'ab'], ['bc', 'ab', 'c']]);
    expect(bridge(2)).toContain('>4 m<');
    expect(bridge(3)).toContain('>≈ 6,9 m<');
    expect(bridge(4)).toContain('>60°<');
    expect(bridge(0)).not.toContain('is-ok');
    const lift = (shown) => renderToString(createElement(LiftPicture, { shown }));
    expect([0, 1, 2, 3, 4].map((n) => lit(lift(n)))).toEqual([0, 1, 1, 2, 2]);
    expect([0, 1, 2, 3, 4].map((n) => notes(lift(n)))).toEqual([
      [],
      ['bc'],
      ['bc', 'a'],
      ['bc', 'a'],
      ['bc', 'a', 'cd'],
    ]);
    expect(lift(1)).toContain('>50 m<');
    expect(lift(2)).toContain('>≈ 23°<');
    expect(lift(4)).toContain('>100 m<');
    // the whole figure stays inside its box (520 × 230)
    const xs = [...lift(4).matchAll(/x[12]?="([\d.]+)"/g)].map((m) => Number(m[1]));
    expect(Math.max(...xs)).toBeLessThan(520);
  });
});
