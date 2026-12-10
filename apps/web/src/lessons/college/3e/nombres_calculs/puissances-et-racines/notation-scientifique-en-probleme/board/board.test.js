import { describe, it, expect } from 'vitest';
import { SCRIPT, BOARD, KEYS, FACTS, SITUATION } from './script';
import { MEMO, OPENING_NUMBERS } from './memo';
import { MOMENTS } from '../../../../../../../features/classSession/boardLessons';
import { openingFacts, partKeys } from '../../../../../../../features/classSession/lessonMemos';
import {
  askProof,
  askHeld,
  askWords,
  groupsOf,
  boardAskOf,
  situationProof,
} from '../../../../../../../features/classSession/lessonScripts';
import { boardFigure } from '../../../../../../../features/classSession/boardFigure';
import { validateGeoFigure } from '../../../../../../common/components/geoFigure';
import {
  typographyErrors,
  agreementErrors,
  stringsIn,
  readText,
} from '../../../../../../common/gameworld/kit/authoring/test/suites';
import { readBank, collisions, storiesOf } from '../../../../../../common/gameworld/kit/authoring/test/bank';
import { YARD, TARGETS, PRODUCTS, RATIOS, W1, W2, W3 } from '../world/yard';
import { lesson } from '../world';
import CLASS_TEST from '../../../../../../../../../../content/class-tests/3e/notation-scientifique-en-probleme.json';

/** « La leçon au tableau » of « Très grand, très petit »: every card and every place on a ruler computed here, apart. */
const KINDS = ['situation', 'ask', 'name', 'trace'];
const steps = SCRIPT.steps;
const asks = steps.filter((s) => s.kind === 'ask');
const names = steps.filter((s) => s.kind === 'name');
const step = (id) => steps.find((s) => s.id === id);

/** Exact enough for the board's short decimals. */
const near = (x, y) => Math.abs(x - y) <= 1e-9 * Math.max(Math.abs(x), Math.abs(y));
const SUPS = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const supValue = (s) => Number([...s].map((c) => (c === '⁻' ? '-' : SUPS.indexOf(c))).join(''));
/**
 * A card or a floor read back from its text, apart from the script — a floor of the ruler in plain text (« 10⁶ »), a
 * card in KaTeX (« $4{,}7 \\times 10^{6}$ », « $10^{6}$ ») → { m, e, value }.
 */
const readCard = (t) => {
  const s = t.replace(/[\u202f\u00a0]/g, '');
  const tex = /^\$(?:(\d+(?:\{,\}\d+)?) \\times )?10\^\{(-?\d+)\}\$$/.exec(s);
  if (tex) {
    const m = tex[1] ? Number(tex[1].replace('{,}', '.')) : 1;
    const e = Number(tex[2]);
    return { m, e, value: Number((m * 10 ** e).toPrecision(12)) };
  }
  const full = /^(\d+(?:,\d+)?) × 10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)$/.exec(s);
  const bare = /^10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)$/.exec(s);
  if (!full && !bare) throw new Error(`cannot read « ${t} »`);
  const m = full ? Number(full[1].replace(',', '.')) : 1;
  const e = supValue(full ? full[2] : bare[1]);
  return { m, e, value: Number((m * 10 ** e).toPrecision(12)) };
};
/** A card written as the board shows it (KaTeX), from its plain reading: « 4,7 × 10⁶ » → « $4{,}7 \\times 10^{6}$ ». */
const card = (t) => {
  const { m, e } = readCard(t);
  return t.includes('×') ? `$${String(m).replace('.', '{,}')} \\times 10^{${e}}$` : `$10^{${e}}$`;
};
/** A number's scientific notation by moving its comma digit by digit (another path than the script's logarithm). */
const sciApart = (v) => {
  let m = v;
  let e = 0;
  while (m >= 10) {
    m /= 10;
    e += 1;
  }
  while (m < 1) {
    m *= 10;
    e -= 1;
  }
  return { m: Number(m.toPrecision(12)), e };
};
const isSci = ({ m }) => m >= 1 && m < 10;
/** The power of ten nearest to a value — read on the exponent, AND by plain distance: the two must agree. */
const orderApart = (v) => {
  const { m, e } = sciApart(v);
  const byLog = m < Math.sqrt(10) ? e : e + 1;
  const byDistance = v - 10 ** e < 10 ** (e + 1) - v ? e : e + 1;
  expect(byLog, `${v}: no doubt about its order`).toBe(byDistance);
  return byLog;
};
const val = ({ m, e }) => Number((m * 10 ** e).toPrecision(12));
/** A figure's floor names, left to right (by their place). */
const floorNames = (fig) =>
  Object.keys(fig.points)
    .filter((n) => fig.points[n][1] === 0 && !(fig.hidden ?? []).includes(n))
    .sort((x, y) => fig.points[x][0] - fig.points[y][0]);

/** The words of each key's NAME: none may stand on the board before its naming station. */
const FORBIDDEN = {
  ecrire: ['notation scientifique', 'rangs', 'un seul chiffre'],
  calculer: ['ensemble', 'calculateur'],
  ordre: ['ordre de grandeur', 'quotient'],
};

describe('Très grand, très petit — the script of the lesson on the board', () => {
  it('uses only the kinds of step the board draws, with unique ids, chapters, short cues and two copybook pages', () => {
    expect(steps.every((s) => KINDS.includes(s.kind))).toBe(true);
    expect(steps.length).toBeLessThanOrEqual(14);
    expect(new Set(steps.map((s) => s.id)).size).toBe(steps.length);
    for (const s of steps) {
      expect(s.chapter, s.id).toBeTruthy();
      expect(readText(s.cue).length, `${s.id}: « ${s.cue} »`).toBeLessThanOrEqual(70);
      // the cue goes through MathText (LessonBoard's footer): what it reads is measured, its formulas closed
      expect(s.cue.split('$').length % 2, s.id).toBe(1);
    }
    expect(steps.at(-1).kind).toBe('trace');
    expect(steps.filter((s) => s.kind === 'trace')).toHaveLength(2);
    expect(groupsOf(SCRIPT)).toHaveLength(4); // three keys and ONE copybook group
  });

  it('opens on the world’s own situation: the lighthouse aims at the Moon, its numbers, a plain card, never a bridge', () => {
    const s = steps[0];
    expect(s).toMatchObject({ id: 'situation', kind: 'situation' });
    expect(steps.filter((x) => x.kind === 'situation')).toHaveLength(1);
    expect(s.bridge).toBeUndefined();
    expect(situationProof(s, boardAskOf(lesson, 'tunable-world'))).toBe('none');
    // the numbers are the world's first target, quoted on purpose
    const t = TARGETS[0];
    expect([SITUATION.m, SITUATION.e]).toEqual([t.a, t.e]);
    expect(sciApart(384000)).toEqual({ m: 3.84, e: 5 });
    expect(val({ m: t.a, e: t.e })).toBe(384000);
    expect(s.text).toContain('$384\\,000$ km');
    expect(s.facts.length).toBeLessThanOrEqual(4);
    expect(s.after).toContain('$3{,}84 \\times 10^{5} = 384\\,000$');
    expect(val({ m: 3.84, e: 4 })).toBe(38400);
    expect(s.after).toContain('$38\\,400$ km');
    // the world's track: three powers of ten on each side of the Moon, nothing placed on it
    expect(validateGeoFigure(s.figure)).toEqual([]);
    const b = boardFigure(s.figure);
    expect(b.kind).toBe('plane');
    expect(b.label).toBeGreaterThanOrEqual(18);
    expect(floorNames(s.figure)).toEqual(['10²', '10³', '10⁴', '10⁵', '10⁶', '10⁷', '10⁸']);
    expect(Object.keys(s.figure.points)).toHaveLength(7);
  });

  it('every ask carries its figure, so no plank bridge is drawn whatever the world; its answer is computed', () => {
    for (const s of asks) {
      expect(askProof(s, undefined), s.id).toBe('none'); // « Le Grand Zoom » says no `boardAsk`
      expect(s.options.length, s.id).toBeLessThanOrEqual(6);
      expect(new Set(s.options).size, s.id).toBe(s.options.length);
      expect(s.answer.length, s.id).toBeGreaterThan(0);
      expect(s.answer.length, `${s.id}: something falls`).toBeLessThan(s.options.length);
      for (const o of s.options) expect(askHeld(s, o), `${s.id} ${o}`).toBe(s.answer.includes(o));
      expect(s.after.replace(/\$[^$]*\$/g, '····').length, s.id).toBeLessThanOrEqual(240);
      expect(s.words?.card, `${s.id}: its own words (A10)`).toBeTruthy();
    }
  });

  it('every figure is a ruler of powers of ten the board can draw; the quantity is placed only after the check (A12)', () => {
    for (const s of asks) {
      for (const f of [s.figure, s.figureAfter]) {
        expect(validateGeoFigure(f), s.id).toEqual([]);
        const b = boardFigure(f);
        expect(b.label, `${s.id}: labels of 18 px or more`).toBeGreaterThanOrEqual(18);
        expect(b.width, s.id).toBeLessThanOrEqual(640);
        expect(b.height, s.id).toBeLessThanOrEqual(300);
      }
      expect(
        Object.keys(s.figure.points).every((n) => s.figure.points[n][1] === 0),
        s.id,
      ).toBe(true);
      expect(floorNames(s.figureAfter)).toEqual(floorNames(s.figure));
      // the floors climb by ten
      const floors = floorNames(s.figure).map((n) => (n === '1' ? 1 : n === '10' ? 10 : readCard(n).value));
      floors.slice(1).forEach((v, i) => expect(near(v, floors[i] * 10), s.id).toBe(true));
    }
  });

  it('places each quantity where its size is, between the two powers of ten around it', () => {
    const at = (s) => {
      const [name] = Object.keys(s.figureAfter.points).filter((n) => s.figureAfter.points[n][1] > 0);
      return s.figureAfter.points[name][0];
    };
    const placeOf = (s, v) => {
      const e = sciApart(v).e;
      const x = (k) =>
        s.figure.points[floorNames(s.figure).find((n) => (n === '1' ? 0 : n === '10' ? 1 : readCard(n).e) === k)][0];
      return [x(e), x(e + 1)];
    };
    const values = {
      foret: 4700000,
      globule: 0.000007,
      pile: 15,
      eau: 30000,
      gouttes: 2800000,
      masses: (6 * 10 ** 24) / (7.3 * 10 ** 22),
    };
    for (const [id, v] of Object.entries(values)) {
      const [lo, hi] = placeOf(step(id), v);
      expect(at(step(id)), id).toBeGreaterThan(lo);
      expect(at(step(id)), id).toBeLessThan(hi);
    }
  });

  it('key 1 — 4 700 000 trees and a cell of 0,000 007 m: the writings worth them, the zeros counted fall', () => {
    const f = step('foret');
    expect(sciApart(4700000)).toEqual({ m: 4.7, e: 6 });
    expect(f.options.map(readCard).map((c) => c.value)).toEqual([4700000, 4700000, 470000, 470000]);
    expect(f.answer).toEqual(['4,7 × 10⁶', '47 × 10⁵'].map(card));
    expect(f.answer.map(readCard).filter(isSci)).toHaveLength(1); // one writing only has one digit before the comma
    expect('4700000'.match(/0/g)).toHaveLength(5); // the zeros counted give 10⁵
    expect(f.after).toContain('$4\\,700\\,000 = 4{,}7 \\times 10^{6} = 47 \\times 10^{5}$');
    const g = step('globule');
    expect(sciApart(0.000007)).toEqual({ m: 7, e: -6 });
    expect(g.answer).toEqual(['7 × 10⁻⁶', '70 × 10⁻⁷'].map(card));
    expect(g.options).toEqual(['7 × 10⁻⁶', '7 × 10⁶', '70 × 10⁻⁷', '7 × 10⁻⁵'].map(card));
    expect('0,000007'.split(',')[1].match(/0/g)).toHaveLength(5); // five zeros after the comma: 10⁻⁵, ten times too much
    expect(g.after).toContain('= \\dfrac{7}{1\\,000\\,000} = 7 \\times 10^{-6}$');
    expect(FACTS.foret).toEqual({ m: 4.7, e: 6 });
    expect(FACTS.globule).toEqual({ m: 7, e: -6 });
  });

  it('key 2 — the pile: 2,5 × 6 = 15 and 10⁵ × 10⁻⁵ = 1, so 1,5 × 10¹ m; the water: 3 × 10⁴ litres each', () => {
    const p = step('pile');
    expect(2.5 * 6).toBe(15);
    expect(val({ m: 2.5, e: 5 }) * val({ m: 6, e: -5 })).toBeCloseTo(15, 9);
    expect(p.answer).toEqual(['1,5 × 10¹', '15 × 10⁰'].map(card));
    expect(p.options).toEqual(['1,5 × 10¹', '15 × 10⁰', '8,5 × 10⁰', '15 × 10⁻²⁵'].map(card));
    expect(p.after).toContain('$10^{5} \\times 10^{-5} = 10^{0} = 1$');
    expect(p.after).toContain('soit $1{,}5 \\times 10^{1}$ m');
    const w = step('eau');
    const each = val({ m: 6.3, e: 9 }) / val({ m: 2.1, e: 5 });
    expect(each).toBeCloseTo(30000, 6);
    expect(w.answer).toEqual(['3 × 10⁴'].map(card));
    expect(w.options).toEqual(['3 × 10⁴', '3 × 10¹⁴', '4,2 × 10⁴', '3 × 10⁻⁴'].map(card));
    expect(w.after).toContain('$6{,}3 \\div 2{,}1 = 3$');
    expect(w.after).toContain('soit 30\u202f000 litres');
    expect(FACTS.pile.sci).toEqual(sciApart(15));
    expect(FACTS.eau.value).toBe(30000);
  });

  it('key 3 — about 10⁶ drops fill the bath; the Earth outweighs the Moon about 10² times', () => {
    const d = step('gouttes');
    const drops = val({ m: 1.4, e: 5 }) / val({ m: 5, e: -2 });
    expect(drops).toBeCloseTo(2800000, 3);
    expect(orderApart(drops)).toBe(6);
    expect(d.answer).toEqual(['10⁶'].map(card));
    expect(d.options).toEqual(['10⁶', '10⁷', '10³', '1,4 × 10⁵'].map(card));
    expect(d.after).toContain('= 0{,}28 \\times 10^{7} = 2{,}8 \\times 10^{6}$');
    const m = step('masses');
    const times = val({ m: 6, e: 24 }) / val({ m: 7.3, e: 22 });
    expect(times).toBeCloseTo(82.19, 2);
    expect(orderApart(times)).toBe(2);
    expect(m.answer).toEqual(['10²'].map(card));
    expect(m.options).toEqual(['10²', '10⁴⁶', '10⁻²', '10¹'].map(card));
    expect(m.after).toContain('\\approx 82{,}2$');
    expect(FACTS.gouttes.order).toBe(6);
    expect(FACTS.masses.order).toBe(2);
  });

  it('names each rule after the class has met it: the three keys in order, the copybook holds them in that order', () => {
    expect(names.map((s) => s.tablet)).toEqual(KEYS);
    steps.forEach((s, i) => {
      if (s.kind === 'name') expect(steps[i - 1].kind, s.id).toBe('ask');
    });
    expect(steps.filter((s) => s.kind === 'trace').flatMap((s) => s.tablets)).toEqual(KEYS);
  });

  it('says no key’s name before its naming station — and the stations’ own words name none', () => {
    names.forEach((n) => {
      const at = steps.indexOf(n);
      const before = stringsIn(steps.slice(0, at)).join(' ').toLowerCase();
      for (const w of FORBIDDEN[n.tablet]) expect(before, `${n.tablet}: « ${w} »`).not.toContain(w);
    });
    const station = stringsIn(asks.map(askWords)).join(' ').toLowerCase();
    for (const w of Object.values(FORBIDDEN).flat()) expect(station, w).not.toContain(w);
    expect(station).not.toMatch(/planche|tient|effondre/);
  });

  it('writes French: typography and agreement of every sentence of the script', () => {
    for (const t of stringsIn(SCRIPT)) {
      expect(typographyErrors(t), t).toEqual([]);
      expect(agreementErrors(t), t).toEqual([]);
    }
  });

  it('uses quantities of its own: none of the student’s targets and calculations, none the bank writes', () => {
    // (the opening situation quotes the world's first target on purpose: `SITUATION`, not in `BOARD`, not checked here)
    const world = [
      ...TARGETS.map((t) => [t.a, t.e]),
      ...[...PRODUCTS, ...RATIOS, W2, W3].flatMap((p) => [
        [p.a, p.m],
        [p.b, p.n],
      ]),
      [W1.a, W1.e],
    ];
    const own = [
      [4.7, 6],
      [7, -6],
      ...[BOARD.pile.count, BOARD.pile.thick, BOARD.eau.water, BOARD.eau.people, BOARD.gouttes.bath].map((x) => [
        x.m,
        x.e,
      ]),
      ...[BOARD.gouttes.drop, BOARD.masses.earth, BOARD.masses.moon].map((x) => [x.m, x.e]),
    ];
    for (const x of own) expect(world, `${x}`).not.toContainEqual(x);
    const bank = readBank('notation-scientifique-en-probleme');
    const flat = bank.sheets.map((x) => x.text.replace(/\\\\/g, '\\')).join('\n');
    const texOf = ({ m, e }) => `${String(m).replace('.', '{,}')} \\times 10^{${e}}`;
    for (const x of own)
      expect(flat.includes(texOf({ m: x[0], e: x[1] })), `${texOf({ m: x[0], e: x[1] })} in the bank`).toBe(false);
    // the headline numbers (100 or more) stand in no bank sheet and no story
    const stories = storiesOf({ unitOf: 'notation-scientifique-en-probleme' });
    for (const n of [4700000, 30000]) expect(collisions(bank, [n], { stories }).clear, `${n}`).toBe(true);
  });
});

describe('Très grand, très petit — the tablets of the student’s world', () => {
  const rules = Object.fromEntries(
    YARD.steps.filter((s) => s.key).map((s) => [s.key.id, { title: s.key.name, lines: s.key.rule.split('\n') }]),
  );
  it('every tablet the board names exists in the world, with its title, its lines and its recalled words', () => {
    expect(Object.keys(rules)).toEqual(KEYS);
    for (const n of names) {
      expect(rules[n.tablet].title, n.id).toBeTruthy();
      expect(n.recall?.length, n.id).toBeGreaterThan(0);
      const text = rules[n.tablet].lines.join(' ');
      for (const w of n.recall) expect(text, `${n.tablet}: « ${w} » in its lines`).toContain(w);
    }
  });
});

describe('Très grand, très petit — the written memo', () => {
  it('has every part of a good lesson plan and runs the four moments in a 45-minute hour', () => {
    expect(partKeys()).toHaveLength(9);
    for (const k of [
      'glance',
      'criteria',
      'openings',
      'phases',
      'anticipated',
      'sequence',
      'written',
      'exit',
      'support',
      'extend',
      'next',
      'connect',
      'stands',
    ])
      expect(MEMO[k], k).toBeTruthy();
    expect(MEMO.phases.map((p) => p.moment)).toEqual([...MOMENTS]);
    expect(MEMO.glance.minutes.map((m) => m.moment)).toEqual([...MOMENTS]);
    expect(MEMO.glance.minutes.reduce((s, m) => s + m.min, 0)).toBe(45);
    expect(MEMO.phases.map((p) => p.min)).toEqual(MEMO.glance.minutes.map((m) => m.min));
    expect(MEMO.criteria).toHaveLength(KEYS.length);
    expect(MEMO.written).toHaveLength(KEYS.length);
  });

  it('opens on the board’s situation, then three more openings, each drawn by its own ruler, numbers true', () => {
    expect(MEMO.openings).toHaveLength(4);
    expect(MEMO.openings.filter((o) => o.board).map((o) => o.id)).toEqual(['lune']);
    expect(new Set(MEMO.openings.map((o) => o.kind)).size).toBe(4);
    // the board's opening IS the board's first step: its title, its numbers, its question, its ruler
    const [first] = MEMO.openings;
    const s0 = steps[0];
    expect(first.title).toBe(s0.title);
    expect(first.story).toBe(s0.text);
    expect(first.ask).toBe(s0.question);
    expect(first.story).toContain('$384\\,000$');
    expect(first.story).toContain('$3{,}84 \\times 10^{n}$');
    expect(first.figure).toEqual(s0.figure);
    expect(sciApart(384000)).toEqual({ m: 3.84, e: 5 });
    expect(first.why).toContain('$3{,}84 \\times 10^{5} = 384\\,000$');
    expect(first.expect).toContain('les 3 zéros');
    expect(first.expect).toContain('les 6 chiffres');
    for (const o of MEMO.openings) {
      expect(validateGeoFigure(o.figure), o.id).toEqual([]);
      expect(openingFacts(o).a, o.id).toBeNull();
    }
    expect(MEMO.openings[1].figure).toEqual(step('foret').figure);
    const { marathon, photos } = OPENING_NUMBERS;
    const steps42 = val(marathon.race) / val(marathon.step);
    expect(steps42).toBeCloseTo(60000, 6);
    expect(MEMO.openings[2].why).toContain('= 0{,}6 \\times 10^{5} = 6 \\times 10^{4}$ : environ $60\\,000$ pas');
    expect(val(photos.key) / val(photos.photo)).toBeCloseTo(16000, 6);
    expect(MEMO.openings[3].why).toContain('$1{,}6 \\times 10^{4}$, soit $16\\,000$ photos');
    expect(val({ m: 4.7, e: 5 })).toBe(470000); // « qui vaut 470 000 »
  });

  it('anticipates answers (right and wrong) with a question to check and one to push forward', () => {
    expect(MEMO.anticipated.filter((a) => a.kind === 'miss').length).toBeGreaterThanOrEqual(3);
    expect(MEMO.anticipated.some((a) => a.kind === 'right')).toBe(true);
    for (const a of MEMO.anticipated) {
      expect(a.assess, a.says).toBeTruthy();
      expect(a.advance, a.says).toBeTruthy();
      expect(a.assess).not.toBe(a.advance);
      expect(`${a.says} ${a.assess} ${a.advance}`, a.says).not.toMatch(/\bfaux\b/i);
    }
    expect(2.5 + 6).toBe(8.5); // « 8,5 × 10⁰ »: the numbers added
  });

  it('writes only true equalities: the criteria, the exit ticket, the extension', () => {
    const [c1, c2, c3] = MEMO.criteria.map((x) => x.check);
    expect(sciApart(c1.n)).toEqual(c1.sci);
    expect(c2.raw).toEqual({ m: c2.x.m * c2.y.m, e: c2.x.e + c2.y.e });
    expect(sciApart(val(c2.raw))).toEqual(c2.sci);
    expect(orderApart(val(c3.x) / val(c3.y))).toBe(c3.order);
    const [x1, x2, x3] = MEMO.exit.map((x) => x.check);
    expect(sciApart(x1.n)).toEqual(x1.sci);
    expect(x2.raw).toEqual({ m: x2.x.m * x2.y.m, e: x2.x.e + x2.y.e });
    expect(sciApart(val(x2.raw))).toEqual(x2.sci);
    expect(sciApart(val(x3.x) / val(x3.y))).toEqual(x3.sci);
    expect(orderApart(val(x3.x) / val(x3.y))).toBe(x3.order);
    const { secondsOrder, maxShift, bigger } = MEMO.extendCheck;
    expect(orderApart(365 * 24 * 3600)).toBe(secondsOrder);
    expect(sciApart(9.99 * 9.99).e).toBe(maxShift); // two numbers under 10: their product is under 100
    expect(val(bigger)).toBe(Math.max(val({ m: 9, e: -4 }), val({ m: 1, e: -3 })));
    expect(MEMO.written[1]).toContain('= 15 \\times 10^{0} = 1{,}5 \\times 10^{1}$');
    expect(MEMO.written[2]).toContain('= 2{,}8 \\times 10^{6}$, environ $10^{6}$');
  });

  it('writes French to the teacher: typography and agreement of every sentence', () => {
    for (const t of stringsIn(MEMO)) {
      expect(typographyErrors(t), t).toEqual([]);
      expect(agreementErrors(t), t).toEqual([]);
    }
    for (const p of MEMO.phases) expect(`${p.teacher} ${p.watch}`, p.moment).not.toMatch(/\b(tu|ton|ta|tes)\b/);
    expect(MEMO.phases.find((p) => p.moment === 'start').teacher).toMatch(/^Vous /);
  });
});

describe('Très grand, très petit — the class test (content/class-tests/3e)', () => {
  const all = [...CLASS_TEST.start, ...CLASS_TEST.end, ...CLASS_TEST.pool];
  /** A LaTeX number read back, apart: « $4{,}7 \\times 10^{6}$ », « $\\dfrac{10^{3}}{10^{5}}$ », « $(5 \\times 10^{4}) \\times … $ ». */
  const readTex = (t) => {
    const js = t
      .replace(/\$/g, '')
      .replace(/\\dfrac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))')
      .replace(/10\^\{(-?\d+)\}/g, '(10**($1))')
      .replace(/\{,\}/g, '.')
      .replace(/\\,/g, '')
      .replace(/\\times/g, '*');
    if (!/^[\d\s.*/()+-]+$/.test(js)) throw new Error(`cannot read « ${t} »`);
    return Number(Function(`return (${js});`)().toPrecision(12));
  };
  /** Is a LaTeX writing a scientific notation: one digit from 1 to 9 before the comma, times a power of ten? */
  const sciTex = (t) => /^\$[1-9](?:\{,\}\d+)? \\times 10\^\{-?\d+\}\$$/.test(t);
  /** The right answer of each check, computed apart. */
  const truth = (c) =>
    ({
      sci: () => c.n,
      decimal: () => val(c),
      product: () => val(c.x) * val(c.y) * (c.unit ?? 1),
      quotient: () => val(c.x) / val(c.y),
      order: () => 10 ** orderApart(val(c.x) / val(c.y)),
    })[c.type]?.();

  it('has its shape: ids, items, two teasers each paired at the end, what the server accepts', () => {
    expect(CLASS_TEST).toMatchObject({ lesson: 'notation-scientifique-en-probleme', grade: '3e', version: 1 });
    expect(new Set(all.map((q) => q.id)).size).toBe(all.length);
    expect(CLASS_TEST.start.length).toBeGreaterThanOrEqual(6);
    expect(CLASS_TEST.end.length).toBeGreaterThan(0);
    expect(CLASS_TEST.pool.length).toBeGreaterThan(0);
    const teasers = CLASS_TEST.start.filter((q) => q.teaser).map((q) => q.id);
    expect(teasers).toHaveLength(2);
    expect(CLASS_TEST.end.filter((q) => q.pairOf).map((q) => q.pairOf)).toEqual(teasers);
    for (const q of all) {
      expect(q.id, q.id).toMatch(/^[A-Za-z0-9_-]{1,40}$/);
      expect(['choice', 'truefalse', 'number'], q.id).toContain(q.kind);
      expect(q.text.length, q.id).toBeLessThanOrEqual(600);
      if (q.kind === 'choice') {
        expect(q.options.length, q.id).toBeGreaterThanOrEqual(2);
        expect(q.options.length, q.id).toBeLessThanOrEqual(6);
        expect(Number.isInteger(q.answer) && q.options[q.answer], q.id).toBeTruthy();
      }
      if (q.kind === 'truefalse') expect(typeof q.answer, q.id).toBe('boolean');
      if (q.kind === 'number') expect(typeof q.answer, q.id).toBe('number');
      expect(['4e.m1.r03', '3e.m1.r02', '3e.m1.r03'], q.id).toContain(q.item);
      expect(q.check?.type, q.id).toBeTruthy();
      for (const t of [q.text, ...(q.options ?? [])]) {
        expect(typographyErrors(t), `${q.id}: ${t}`).toEqual([]);
        expect(t, q.id).not.toMatch(/\bfaux\b/i);
      }
    }
    for (const q of CLASS_TEST.start.filter((x) => !x.teaser)) expect(q.item, q.id).not.toBe('3e.m1.r03');
    for (const q of CLASS_TEST.start.filter((x) => x.teaser)) expect(q.item, q.id).toBe('3e.m1.r03');
  });

  it('every answer is computed again here, by moving the comma or reading the writing back', () => {
    for (const q of all) {
      const c = q.check;
      if (c.type === 'isSci') expect(q.answer, q.id).toBe(isSci(c));
      else if (c.type === 'equals') expect(q.answer, q.id).toBe(near(readTex(c.left), readTex(c.right)));
      else if (c.type === 'exp') expect(q.answer, q.id).toBe(c.op === 'prod' ? c.m + c.n : c.m - c.n);
      else if (c.type === 'exponent') {
        expect(q.answer, q.id).toBe(sciApart(c.n).e);
        // an exponent read off a quotient: the quotient is computed again, and the mantissa the text gives is its own
        if (c.quotient) {
          expect(near(val(c.quotient.x) / val(c.quotient.y), c.n), q.id).toBe(true);
          expect(q.text, q.id).toContain(`= ${String(sciApart(c.n).m).replace('.', '{,}')} \\times 10^{n}`);
        }
      } else if (c.type === 'compare') {
        const values = q.options.map(readTex);
        expect(values[q.answer], q.id).toBe(c.want === 'max' ? Math.max(...values) : Math.min(...values));
      } else if (q.kind === 'number') expect(near(q.answer, truth(c)), `${q.id}: ${truth(c)}`).toBe(true);
      else {
        // a choice: exactly one option is worth the truth AND is written as the question asks, and it is the answer
        const fit = (o) => near(readTex(o), truth(c)) && (c.type === 'order' || sciTex(o));
        expect(q.options.filter(fit), q.id).toHaveLength(1);
        expect(fit(q.options[q.answer]), q.id).toBe(true);
      }
    }
  });
});
