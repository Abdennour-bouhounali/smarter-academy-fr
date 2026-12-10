import { describe, it, expect } from 'vitest';
import { SCRIPT, BOARD, KEYS, FACTS, SITUATION } from './script';
import { MEMO, OPENING_RULERS } from './memo';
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
import { readBank } from '../../../../../../common/gameworld/kit/authoring/test/bank';
import { YARD, WINCH, COUNTER, W1, W2, W3, W4 } from '../world/yard';
import { lesson } from '../world';
import CLASS_TEST from '../../../../../../../../../../content/class-tests/3e/puissances-d-exposant-negatif.json';

/** « La leçon au tableau » of « Les puissances d’exposant négatif »: every floor and every card computed here, apart. */
const KINDS = ['situation', 'ask', 'name', 'trace'];
const steps = SCRIPT.steps;
const asks = steps.filter((s) => s.kind === 'ask');
const names = steps.filter((s) => s.kind === 'name');
const step = (id) => steps.find((s) => s.id === id);

/** A card read back from its text, apart from the script: « 0,000 1 », « −1 000 », « 3⁻² », « 10³ ». */
const SUPS = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const readCard = (t) => {
  const s = t.replace(/[   ]/g, '').replace('−', '-');
  const pow = /^(\d+)([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)$/.exec(s);
  if (pow) {
    const e = Number([...pow[2]].map((c) => (c === '⁻' ? '-' : SUPS.indexOf(c))).join(''));
    return Number(pow[1]) ** e;
  }
  return Number(s.replace(',', '.'));
};
/** The floor where a winch stops, by moving the cabin wheel by wheel from 1 (another path than the exponents). */
const ride = (a, up, down) => {
  let v = 1;
  for (let i = 0; i < up; i += 1) v *= a;
  for (let i = 0; i < down; i += 1) v /= a;
  return v;
};
/** The number of each winch whose cards are exponents. */
const WINCH_OF = { deplie: 3, 'neuf-six': 10, paquets: 3 };
const near = (x, y) => Math.abs(x - y) <= 1e-12 * Math.max(1, Math.abs(y));
/** A figure's floor names, left to right (by their place: an object's keys « 1 », « 10 » come first in JS). */
const floorNames = (fig) =>
  Object.keys(fig.points)
    .filter((n) => n !== 'Cabine')
    .sort((x, y) => fig.points[x][0] - fig.points[y][0]);

/** The words of each key's NAME: none may stand on the board before its naming station. */
const FORBIDDEN = {
  quotient: ['paire'],
  inverse: ['inverse', 'exposant négatif'],
  definition: ['déplie', 'définition', 'une seule puissance'],
  regles: ['compteur', 'ajoute', 'soustrai'],
};

describe('Les puissances d’exposant négatif — the script of the lesson on the board', () => {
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
    expect(groupsOf(SCRIPT)).toHaveLength(5); // four keys and ONE copybook group
  });

  it('opens on the world’s own situation: Zéro’s first winch, its numbers, on a plain card, never a bridge', () => {
    const s = steps[0];
    expect(s).toMatchObject({ id: 'situation', kind: 'situation' });
    expect(steps.filter((x) => x.kind === 'situation')).toHaveLength(1);
    expect(s.bridge).toBeUndefined();
    expect(situationProof(s, boardAskOf(lesson, 'tunable-world'))).toBe('none');
    // the numbers are the world's first winch, quoted on purpose
    const w = WINCH.quotient[0];
    expect([SITUATION.a, SITUATION.up, SITUATION.down]).toEqual([w.a, w.m, w.n]);
    expect(s.text).toContain(`$${w.m}$ roues « $\\times ${w.a}$ »`);
    expect(s.text).toContain(`$${w.n}$ roues « $\\div ${w.a}$ »`);
    expect(s.facts.length).toBeLessThanOrEqual(4);
    // where the cabin stops, wheel by wheel: 0,01 — under 1, never 0
    expect(ride(w.a, w.m, w.n)).toBeCloseTo(0.01, 15);
    expect(s.after).toContain('= \\dfrac{1}{10 \\times 10} = 0{,}01$');
    // the world's floors around 1, the cabin nowhere: the figure shows no answer
    expect(validateGeoFigure(s.figure)).toEqual([]);
    const b = boardFigure(s.figure);
    expect(b.kind).toBe('plane');
    expect(b.label).toBeGreaterThanOrEqual(18);
    expect(floorNames(s.figure)).toEqual(['0,01', '0,1', '1', '10', '100']);
    expect(s.figure.points.Cabine).toBeUndefined();
  });

  it('every ask carries its figure, so no plank bridge is drawn whatever the world; its answer is computed', () => {
    for (const s of asks) {
      expect(askProof(s, undefined), s.id).toBe('none'); // « Le Grand Zoom » says no `boardAsk`
      expect(s.options.length, s.id).toBeLessThanOrEqual(6);
      expect(new Set(s.options).size, s.id).toBe(s.options.length);
      expect(s.answer.length, s.id).toBeGreaterThan(0);
      expect(s.answer.length, `${s.id}: something falls`).toBeLessThan(s.options.length);
      for (const o of s.options) expect(askHeld(s, o), `${s.id} ${o}`).toBe(s.answer.includes(o));
      expect(s.after, s.id).toBeTruthy();
      // an after beside a figure: about 200 characters and one fraction row (B46)
      expect(s.after.replace(/\$[^$]*\$/g, '····').length, s.id).toBeLessThanOrEqual(240);
      expect(s.words?.card, `${s.id}: its own words (A10)`).toBeTruthy();
    }
  });

  it('every figure is a ruler the board can draw: valid, readable at 1366 × 768, the cabin only after the check (A12)', () => {
    for (const s of asks) {
      for (const f of [s.figure, s.figureAfter]) {
        expect(validateGeoFigure(f), s.id).toEqual([]);
        const b = boardFigure(f);
        expect(b.kind, s.id).toBe('plane');
        expect(b.label, `${s.id}: labels of 18 px or more`).toBeGreaterThanOrEqual(18);
        expect(b.width, `${s.id}: width`).toBeLessThanOrEqual(640);
        expect(b.height, `${s.id}: height`).toBeLessThanOrEqual(300);
      }
      expect(s.figure.points.Cabine, s.id).toBeUndefined();
      expect(s.figureAfter.points.Cabine, s.id).toBeDefined();
      expect(floorNames(s.figureAfter)).toEqual(floorNames(s.figure));
      // the cabin stands over the floor of the right card (a card « Exposant » is the exponent of the winch's number)
      const under = s.figureAfter.segments.find((g) => g.from === 'Cabine').to;
      const truth = s.words.card === 'Exposant' ? WINCH_OF[s.id] ** readCard(s.answer[0]) : readCard(s.answer[0]);
      expect(readCard(under), s.id).toBeCloseTo(truth, 12);
      // before the check, the floor where the cabin stops is never named (A12)
      if (under !== '1') expect(s.figure.hidden ?? [], `${s.id}: the stop unnamed`).toContain(under);
      expect(s.figureAfter.points[under][0]).toBe(s.figureAfter.points.Cabine[0]);
      // the floors climb from left to right, each a power of the winch's number
      const values = floorNames(s.figure).map(readCard);
      values.slice(1).forEach((v, i) => expect(v, s.id).toBeGreaterThan(values[i]));
    }
  });

  it('key 1 — one wheel up and five down on a winch of 10: 0,000 1, never 0; two and two on a winch of 5: 1', () => {
    const t = step('treuil');
    expect(ride(10, 1, 5)).toBeCloseTo(0.0001, 15);
    expect(t.answer.map(readCard)).toEqual([0.0001]);
    expect(t.options.map(readCard)).toEqual([0.0001, 10000, 0]);
    expect(t.text).toContain('$\\dfrac{10}{10 \\times 10 \\times 10 \\times 10 \\times 10}$');
    expect(t.after).toContain('= \\dfrac{1}{10\\,000} = 0{,}000\\,1$');
    expect(floorNames(t.figure)).toEqual(['0,000 1', '0,001', '0,01', '0,1', '1', '10']);
    expect(t.figure.hidden).toEqual(['0,000 1', '0,001', '0,01', '0,1']);
    const a = step('autant');
    expect(ride(5, 2, 2)).toBe(1);
    expect(a.answer).toEqual(['1']);
    expect(a.options.map(readCard)).toEqual([0, 1, 25, 0.04]);
    expect(FACTS.treuil).toEqual({ e: -4, value: 0.0001 });
    expect(FACTS.autant.value).toBe(1);
  });

  it('key 2 — the floor 2⁻³ holds 0,125 and the floor 10⁻⁵ holds 0,000 01: positive numbers under 1', () => {
    const d = step('descente');
    expect(ride(2, 0, 3)).toBe(0.125);
    expect(d.answer).toEqual(['0,125']);
    // the traps the lesson names: −8, −6, and the floor above 1
    expect(d.options.map(readCard)).toEqual([0.125, -8, -6, 8]);
    expect(d.after).toContain('$2^{-3} = \\dfrac{1}{2^{3}} = \\dfrac{1}{8} = 0{,}125$');
    const p = step('plancher');
    expect(ride(10, 0, 5)).toBeCloseTo(0.00001, 15);
    expect(p.answer).toEqual(['0,000 01']);
    expect(p.options.map(readCard)).toEqual([0.00001, -100000, -50]);
    expect(p.after).toContain('= \\dfrac{1}{100\\,000} = 0{,}000\\,01$');
    for (const s of [d, p]) expect(s.answer.map(readCard).every((v) => v > 0 && v < 1)).toBe(true);
  });

  it('key 3 — 3³ × 3⁻⁵ unfolded: three factors up, five down, two left down: 3⁻²', () => {
    const s = step('deplie');
    expect(ride(3, 3, 5)).toBeCloseTo(1 / 9, 15);
    expect(s.answer).toEqual(['−2']);
    // the traps: the exponents multiplied, the side forgotten, the signs dropped (3 + 5)
    expect(s.options).toEqual(['−2', '−15', '2', '8']);
    expect(s.after).toContain(
      '= \\dfrac{3 \\times 3 \\times 3}{3 \\times 3 \\times 3 \\times 3 \\times 3} = \\dfrac{1}{3 \\times 3} = 3^{-2}$',
    );
    expect(FACTS.deplie.e).toBe(-2);
    expect(floorNames(s.figure)).toEqual(['3⁻³', '3⁻²', '3⁻¹', '1', '3', '3²', '3³']);
    expect(s.figure.hidden).toEqual(['3⁻²', '3⁻¹', '3', '3²']);
  });

  it('key 4 — 10⁹ × 10⁻⁶ counted: 10³; five packets of 3²: 3¹⁰', () => {
    const c = step('neuf-six');
    expect(ride(10, 9, 6)).toBeCloseTo(1000, 9);
    expect(c.answer).toEqual(['3']);
    expect(c.options).toEqual(['3', '−54', '15', '−3']);
    expect(c.after).toContain('$9 + (-6) = 3$');
    expect(c.after).toContain('$10^{-54}$');
    const q = step('paquets');
    expect(ride(3, 10, 0)).toBe(ride(3 ** 2, 5, 0)); // five packets of 3² are ten wheels « × 3 »
    expect(q.answer).toEqual(['10']);
    expect(q.options).toEqual(['10', '7', '32']);
    expect(q.after).toContain('$2 \\times 5 = 10$');
    expect(FACTS.compteur.e).toBe(3);
    expect(FACTS.paquets.e).toBe(10);
  });

  it('names each rule after the class has met it: the four keys in order, the copybook holds them in that order', () => {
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
    // the cards and verdicts speak of floors, never of planks (A10)
    expect(station).not.toMatch(/planche|tient|effondre/);
  });

  it('writes French: typography and agreement of every sentence of the script', () => {
    for (const t of stringsIn(SCRIPT)) {
      expect(typographyErrors(t), t).toEqual([]);
      expect(agreementErrors(t), t).toEqual([]);
    }
  });

  it('uses winches of its own: none of the student’s machines, no calculation the bank writes', () => {
    // (the opening situation quotes the world's first winch on purpose: `SITUATION`, not in `BOARD`, not checked here)
    const own = [
      [BOARD.treuil.a, BOARD.treuil.up, BOARD.treuil.down],
      [BOARD.autant.a, BOARD.autant.up, BOARD.autant.down],
      [BOARD.descente.a, BOARD.descente.up, BOARD.descente.down],
      [BOARD.deplie.a, BOARD.deplie.m, -BOARD.deplie.n],
    ];
    const world = [...WINCH.quotient, ...WINCH.inverse, ...WINCH.definition].map((w) => [w.a, w.m, w.n]);
    for (const w of own) expect(world, `${w}`).not.toContainEqual(w);
    const counted = COUNTER.map((c) => [c.a, c.m, c.n, c.op]);
    expect(counted).not.toContainEqual([10, 9, -6, 'prod']);
    expect(counted).not.toContainEqual([3, 2, 5, 'pow']);
    for (const w of [W1, W2, W3, W4]) expect([w.a, w.m, w.n]).not.toEqual([3, 3, 5]);
    // the bank's sheets, their LaTeX unescaped: none writes the board's calculations (a lone power such as 2⁻³ or
    // 10⁻⁵ is the lesson's vocabulary: every bank of the unit writes them)
    const flat = readBank('puissances-d-exposant-negatif')
      .sheets.map((x) => x.text.replace(/\\\\/g, '\\'))
      .join('\n');
    for (const tex of [
      '3^{3} \\times 3^{-5}',
      '10^{9} \\times 10^{-6}',
      '(3^{2})^{5}',
      '\\dfrac{10}{10 \\times 10 \\times 10 \\times 10 \\times 10}',
      '6 \\times 6 \\times 6',
      '8^{-2}',
      '\\dfrac{7^{3}}{7^{8}}',
    ])
      expect(flat.includes(tex), `${tex} in the bank`).toBe(false);
  });
});

describe('Les puissances d’exposant négatif — the tablets of the student’s world', () => {
  // the world's tablets are its yard's keys (`slabLesson`: one wording for his world and for the board)
  const rules = Object.fromEntries(
    YARD.steps.filter((s) => s.key).map((s) => [s.key.id, { title: s.key.name, lines: s.key.rule.split('\n') }]),
  );
  it('every tablet the board names exists in the world, with its title, its lines and its recalled words', () => {
    expect(Object.keys(rules)).toEqual(KEYS);
    for (const id of KEYS) {
      expect(rules[id].title, id).toBeTruthy();
      expect(rules[id].lines.length, id).toBeGreaterThan(0);
    }
    for (const n of names) {
      expect(n.recall?.length, n.id).toBeGreaterThan(0);
      // « Qui s’en souvient ? » blanks the tablet's LINES, never its title
      const text = rules[n.tablet].lines.join(' ');
      for (const w of n.recall) expect(text, `${n.tablet}: « ${w} » in its lines`).toContain(w);
    }
  });
});

describe('Les puissances d’exposant négatif — the written memo', () => {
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
    expect(MEMO.criteria).toHaveLength(KEYS.length); // one observable criterion per key
    expect(MEMO.written).toHaveLength(KEYS.length);
  });

  it('opens on the board’s situation, then three more openings, each drawn by its own ruler, numbers true', () => {
    expect(MEMO.openings).toHaveLength(4);
    expect(MEMO.openings.filter((o) => o.board).map((o) => o.id)).toEqual(['jetpack']);
    expect(new Set(MEMO.openings.map((o) => o.kind)).size).toBe(4);
    // the board's opening IS the board's first step: its title, its numbers, its question, its ruler
    const [first] = MEMO.openings;
    const s0 = steps[0];
    expect(first.title).toBe(s0.title);
    expect(first.story).toBe(s0.text);
    expect(first.ask).toBe(s0.question);
    for (const n of [SITUATION.up, SITUATION.down]) expect(first.story).toContain(`$${n}$`);
    expect(first.story).toContain(`$\\times ${SITUATION.a}$`);
    expect(first.figure).toEqual(s0.figure);
    expect(ride(SITUATION.a, SITUATION.up, SITUATION.down)).toBeCloseTo(0.01, 15);
    expect(first.why).toContain('$\\dfrac{1}{100} = 0{,}01$');
    expect(first.expect).toContain('$-100$');
    for (const o of MEMO.openings) {
      expect(validateGeoFigure(o.figure), o.id).toEqual([]);
      expect(openingFacts(o).a, `${o.id}: a figure, nothing to lay`).toBeNull();
      expect(o.figure.points.Cabine, `${o.id}: no answer drawn`).toBeUndefined();
    }
    expect(MEMO.openings[1].figure).toEqual(step('treuil').figure);
    // the dye: three divisions by 10; the sheet: four folds
    const { dilution, pliage } = OPENING_RULERS;
    expect(ride(dilution.a, 0, 3)).toBeCloseTo(0.001, 15);
    expect(floorNames(MEMO.openings[2].figure)[0]).toBe('0,001');
    expect(MEMO.openings[2].why).toContain('$\\dfrac{1}{10^{3}} = 0{,}001$');
    expect(ride(pliage.a, 0, 4)).toBe(0.0625);
    expect(floorNames(MEMO.openings[3].figure)[0]).toBe('0,062 5');
    expect(MEMO.openings[3].why).toContain('= \\dfrac{1}{16} = 0{,}062\\,5$');
    expect(2 * -4).toBe(-8); // « quatre fois moins deux »
  });

  it('anticipates answers (right and wrong) with a question to check and one to push forward', () => {
    expect(MEMO.anticipated.filter((a) => a.kind === 'miss').length).toBeGreaterThanOrEqual(3);
    expect(MEMO.anticipated.some((a) => a.kind === 'right')).toBe(true);
    for (const a of MEMO.anticipated) {
      expect(a.assess, a.says).toBeTruthy();
      expect(a.advance, a.says).toBeTruthy();
      expect(a.assess).not.toBe(a.advance);
    }
    // the misses are what they say: multiplied exponents, added packets
    expect(2 * -4).toBe(-8);
    expect(2 + 5).toBe(7);
    expect(ride(3, 3, 5)).not.toBe(3 ** -15);
    expect(ride(2, 0, 3)).toBeGreaterThan(0);
  });

  it('writes only true equalities: the criteria, the exit ticket, the extension', () => {
    const [c1, c2, c3, c4] = MEMO.criteria.map((x) => x.check);
    expect(ride(c1.a, c1.up, c1.down)).toBeCloseTo(c1.a ** c1.e, 15);
    expect(c2.a ** c2.e).toBe(c2.value);
    expect(ride(c3.a, c3.m, -c3.n)).toBeCloseTo(c3.a ** c3.e, 15);
    expect(c4.prod[0] + c4.prod[1]).toBe(c4.prod[2]);
    expect(c4.pow[0] * c4.pow[1]).toBe(c4.pow[2]);
    const [x1, x2, x3] = MEMO.exit.map((x) => x.check);
    expect(ride(x1.a, x1.up, x1.down)).toBeCloseTo(1 / x1.den, 15);
    expect(MEMO.exit[0].a).toContain(`\\dfrac{1}{${x1.den}}`);
    expect(x2.a ** -x2.e).toBe(x2.den);
    expect(1 / x2.den).toBe(x2.value);
    expect(MEMO.exit[1].a).toContain('0{,}015\\,625$');
    expect(ride(x3.a, x3.m, x3.n)).toBeCloseTo(x3.a ** x3.e, 15);
    const { oneMinus7, bigger, zerosOf10Minus6 } = MEMO.extendCheck;
    expect(oneMinus7).toBe(ride(1, 0, 7));
    expect(bigger).toEqual(2 ** -3 > 3 ** -2 ? [2, -3] : [3, -2]);
    expect(zerosOf10Minus6).toBe((0.000001).toFixed(6).split('.')[1].indexOf('1'));
    expect(MEMO.written[0]).toContain('= 0{,}000\\,1$');
    expect(MEMO.written[1]).toContain('$2^{-3} = \\dfrac{1}{8} = 0{,}125$');
    expect(MEMO.written[2]).toContain('$3^{3} \\times 3^{-5} = 3^{-2}$');
    expect(MEMO.written[3]).toContain('$10^{9} \\times 10^{-6} = 10^{3}$');
  });

  it('writes French to the teacher: typography and agreement of every sentence', () => {
    for (const t of stringsIn(MEMO)) {
      expect(typographyErrors(t), t).toEqual([]);
      expect(agreementErrors(t), t).toEqual([]);
    }
    // « vous » to the teacher (the questions he asks a student say « tu »: those are the student's)
    for (const p of MEMO.phases) expect(`${p.teacher} ${p.watch}`, p.moment).not.toMatch(/\b(tu|ton|ta|tes)\b/);
    expect(MEMO.phases.find((p) => p.moment === 'start').teacher).toMatch(/^Vous /);
  });
});

describe('Les puissances d’exposant négatif — the class test (content/class-tests/3e)', () => {
  const all = [...CLASS_TEST.start, ...CLASS_TEST.end, ...CLASS_TEST.pool];
  /** A LaTeX number or power read back, apart: « $\\dfrac{1}{8}$ », « $2^{-3}$ », « $0{,}001$ », « $3^{2} \\times 3^{-1}$ ». */
  const readTex = (t) => {
    const js = t
      .replace(/\$/g, '')
      .replace(/\\dfrac\{([^}]*)\}\{([^}]*)\}/g, '(($1)/($2))')
      .replace(/(\d+)\^\{(-?\d+)\}/g, '($1**($2))')
      .replace(/\{,\}/g, '.')
      .replace(/\\,/g, '')
      .replace(/\\times/g, '*')
      .replace(/−/g, '-');
    if (!/^[\d\s.*/()+-]+$/.test(js)) throw new Error(`cannot read « ${t} »`);
    return Function(`return (${js});`)();
  };
  /** The right value of each kind of check, computed by moving a cabin wheel by wheel. */
  const solve = (c) =>
    ({
      power: () => ride(c.a, Math.max(c.e, 0), Math.max(-c.e, 0)),
      quotient: () => ride(c.a, c.up, c.down),
      product: () => ride(c.a, Math.max(c.m, 0) + Math.max(c.n, 0), Math.max(-c.m, 0) + Math.max(-c.n, 0)),
      ratio: () => ride(c.a, Math.max(c.m, 0) + Math.max(-c.n, 0), Math.max(-c.m, 0) + Math.max(c.n, 0)),
      powpow: () => ride(c.a, c.m * c.k, 0),
      left: () => Math.abs(c.up - c.down),
    })[c.type]();

  it('has its shape: ids, items, two teasers each paired at the end, what the server accepts', () => {
    expect(CLASS_TEST).toMatchObject({ lesson: 'puissances-d-exposant-negatif', grade: '3e', version: 1 });
    expect(new Set(all.map((q) => q.id)).size).toBe(all.length);
    expect(CLASS_TEST.start.length).toBeGreaterThanOrEqual(6);
    expect(CLASS_TEST.end.length).toBeGreaterThan(0);
    expect(CLASS_TEST.pool.length).toBeGreaterThan(0);
    const teasers = CLASS_TEST.start.filter((q) => q.teaser).map((q) => q.id);
    expect(teasers).toHaveLength(2);
    expect(CLASS_TEST.end.filter((q) => q.pairOf).map((q) => q.pairOf)).toEqual(teasers);
    for (const q of all) {
      // `ClassSessionService::cleanQuestions`: an id, a known kind, a text of 600 characters at most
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
      expect(['4e.m1.r04', '4e.m1.r02', '3e.m1.r02'], q.id).toContain(q.item);
      expect(q.check?.type, q.id).toBeTruthy();
      for (const t of [q.text, ...(q.options ?? [])]) {
        expect(typographyErrors(t), `${q.id}: ${t}`).toEqual([]);
        expect(t, q.id).not.toMatch(/\bfaux\b/i);
      }
    }
    // the start opens on what the lesson stands on; the new lesson only in its teasers
    for (const q of CLASS_TEST.start.filter((x) => !x.teaser)) expect(q.item, q.id).toMatch(/^4e\./);
    for (const q of CLASS_TEST.start.filter((x) => x.teaser)) expect(q.item, q.id).toBe('3e.m1.r02');
  });

  it('every answer is computed again here, by moving a cabin wheel by wheel', () => {
    for (const q of all) {
      const c = q.check;
      if (q.kind === 'number') {
        expect(q.answer, q.id).toBeCloseTo(c.type === 'exponent' ? c.e : solve(c), 12);
        if (c.type === 'exponent')
          expect(ride(c.a, Math.max(c.e, 0), Math.max(-c.e, 0)), q.id).toBeCloseTo(solve(c.of), 12);
      } else if (q.kind === 'choice') {
        const truth = solve(c);
        const values = q.options.map(readTex);
        // exactly one option is worth the truth, and it is the answer
        expect(
          values.filter((v) => near(v, truth)),
          `${q.id}: ${values}`,
        ).toHaveLength(1);
        expect(near(values[q.answer], truth), q.id).toBe(true);
      } else {
        expect(q.answer, q.id).toBe(near(solve(c.of), readTex(c.value)));
      }
    }
  });

  it('uses numbers of its own: none of the board’s calculations, none of the student’s machines', () => {
    const text = all.map((q) => [q.text, ...(q.options ?? [])].join(' ')).join('\n');
    for (const tex of [
      '3^{3} \\times 3^{-5}',
      '10^{9} \\times 10^{-6}',
      '(3^{2})^{5}',
      '8^{-2}',
      '\\dfrac{7^{3}}{7^{8}}',
    ])
      expect(text.includes(tex), tex).toBe(false);
  });
});
