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
import { readBank } from '../../../../../../common/gameworld/kit/authoring/test/bank';
import { YARD, SQUARES, CABLES, ORDERS, W1, W2, W3, PHONE } from '../world/yard';
import { lesson } from '../world';
import CLASS_TEST from '../../../../../../../../../../content/class-tests/3e/racine-carree-en-probleme.json';

/** « La leçon au tableau » of « Utiliser la racine carrée pour calculer une longueur »: every card computed here, apart. */
const KINDS = ['situation', 'ask', 'name', 'trace'];
const steps = SCRIPT.steps;
const asks = steps.filter((s) => s.kind === 'ask');
const names = steps.filter((s) => s.kind === 'name');
const step = (id) => steps.find((s) => s.id === id);

/**
 * Squares compared WITHOUT a square root — in hundredths, integers only: the whole numbers or the decimals around √a are
 * found by squaring, as the class does.
 */
const cents = (v) => Math.round(v * 100);
const squareIsExactly = (v, a) => cents(v) ** 2 === Math.round(a * 10000);
/** The whole numbers lo < √a < lo + 1, found by climbing the squares. */
const wholeAround = (a) => {
  let n = 0;
  while ((n + 1) ** 2 <= a) n += 1;
  return [n, n + 1];
};
/** √a rounded to d digits, found by climbing in steps of 10⁻ᵈ and comparing squares to the middle of two steps. */
const roundApart = (a, d) => {
  const u = 10 ** d;
  let k = 0;
  while ((k + 1) ** 2 <= a * u * u) k += 1; // k / u ≤ √a < (k + 1) / u
  return (2 * k + 1) ** 2 <= 4 * a * u * u ? (k + 1) / u : k / u; // compare √a with the middle (k + ½) / u
};
/** A card read back from its text: « $8$ m et $9$ m », « 8,2 m », « $6{,}56$ m », « $\\sqrt{109}$ m », « √109 m ». */
const readCard = (t) => {
  const s = plain(t);
  const pair = /^entre (\d+) m et (\d+) m$/.exec(s);
  if (pair) return { lo: Number(pair[1]), hi: Number(pair[2]) };
  const root = /^√(\d+) m$/.exec(s);
  if (root) return { root: Number(root[1]), value: Math.sqrt(Number(root[1])) };
  const dec = /^(\d+(?:,\d+)?) m$/.exec(s);
  if (dec) return { value: Number(dec[1].replace(',', '.')) };
  throw new Error(`cannot read « ${t} »`);
};
/** A card's KaTeX read as plain text: « $\\sqrt{109}$ m » → « √109 m », « $8$ m et $9$ m » → « entre 8 m et 9 m ». */
const plain = (t) => {
  const s = t.replace(/[\u202f\u00a0]/g, ' ');
  const pair = /^\$(\d+)\$ m et \$(\d+)\$ m$/.exec(s);
  if (pair) return `entre ${pair[1]} m et ${pair[2]} m`;
  return s
    .replace(/\\sqrt\{(\d+)\}/g, '√$1')
    .replace(/\{,\}/g, ',')
    .replace(/\$/g, '');
};
/** The labels a figure writes on its segments. */
const segLabels = (fig) => fig.segments.map((g) => (Array.isArray(g) ? null : g.label)).filter(Boolean);

/** The words of each key's NAME: none may stand on the board before its naming station. */
const FORBIDDEN = {
  cote: ['encadre', 'approche'],
  pythagore: ['carré de la longueur', 'câble'],
  precision: ['précision', 'valeur exacte', 'valeur approchée'],
};

describe('La racine carrée en problème — the script of the lesson on the board', () => {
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

  it('opens on the world’s own situation: the garden of 30 m², a plain card, never a bridge', () => {
    const s = steps[0];
    expect(s).toMatchObject({ id: 'situation', kind: 'situation' });
    expect(steps.filter((x) => x.kind === 'situation')).toHaveLength(1);
    expect(s.bridge).toBeUndefined();
    expect(situationProof(s, boardAskOf(lesson, 'science-stand'))).toBe('none');
    // the number is the world's first square, quoted on purpose
    expect(SITUATION.area).toBe(SQUARES[0].area);
    expect(s.text).toContain(`$${SQUARES[0].area}$ m²`);
    expect(s.facts.length).toBeLessThanOrEqual(4);
    // its side, apart, by squaring: 5² < 30 < 6², and in hundredths 5,4² < 30 < 5,5²
    expect(wholeAround(30)).toEqual([5, 6]);
    expect(cents(5.4) ** 2).toBe(291600);
    expect(cents(5.5) ** 2).toBe(302500);
    expect(cents(5.4) ** 2 < 300000 && 300000 < cents(5.5) ** 2).toBe(true);
    expect(s.after).toContain('$5^{2} = 25$ et $6^{2} = 36$');
    expect(s.after).toContain('$5{,}4^{2} = 29{,}16$ et $5{,}5^{2} = 30{,}25$');
    // the figure: a square, its side « ? » — no length on it
    expect(validateGeoFigure(s.figure)).toEqual([]);
    const b = boardFigure(s.figure);
    expect(b.kind).toBe('plane');
    expect(b.label).toBeGreaterThanOrEqual(18);
    expect(segLabels(s.figure)).toEqual(['?']);
  });

  it('every ask carries its figure, so no plank bridge is drawn whatever the world; its answer is computed', () => {
    for (const s of asks) {
      expect(askProof(s, undefined), s.id).toBe('none'); // « Le Grand Zoom » says no `boardAsk`
      expect(s.options.length, s.id).toBeLessThanOrEqual(6);
      expect(new Set(s.options).size, s.id).toBe(s.options.length);
      expect(s.answer, `${s.id}: one card only`).toHaveLength(1);
      for (const o of s.options) expect(askHeld(s, o), `${s.id} ${o}`).toBe(s.answer.includes(o));
      expect(s.after.replace(/\$[^$]*\$/g, '····').length, s.id).toBeLessThanOrEqual(240);
      expect(s.words?.card, `${s.id}: its own words (A10)`).toBeTruthy();
    }
  });

  it('every figure is the situation’s square or right triangle, drawable; the length found is written only after the check (A12)', () => {
    for (const s of asks) {
      for (const f of [s.figure, s.figureAfter]) {
        expect(validateGeoFigure(f), s.id).toEqual([]);
        const b = boardFigure(f);
        expect(b.label, `${s.id}: labels of 18 px or more`).toBeGreaterThanOrEqual(18);
        // the bounds of the geometry boards (`triangles-semblables`): a square is as tall as it is wide
        expect(b.width, s.id).toBeLessThanOrEqual(520);
        expect(b.height, s.id).toBeLessThanOrEqual(480);
      }
      expect(Object.keys(s.figureAfter.points)).toEqual(Object.keys(s.figure.points));
      const before = segLabels(s.figure).join(' ');
      expect(before, s.id).not.toContain(plain(s.answer[0]));
      expect(segLabels(s.figureAfter).join(' '), s.id).not.toBe(before);
    }
    // the triangles are right-angled where the figure says, their sides in the situation's proportions
    const ramp = step('rampe').figure;
    const [A, B, C] = ['A', 'B', 'C'].map((n) => ramp.points[n]);
    expect((B[0] - A[0]) * (C[0] - B[0]) + (B[1] - A[1]) * (C[1] - B[1])).toBeCloseTo(0, 9);
    expect((C[1] - B[1]) / (B[0] - A[0])).toBeCloseTo(BOARD.rampe.high / BOARD.rampe.ground, 9);
    const kite = step('ficelle').figure;
    const [H, O, K] = ['P', 'O', 'K'].map((n) => kite.points[n]);
    expect(O[1] - H[1]).toBe(0);
    expect(K[0] - O[0]).toBe(0);
    expect(Math.hypot(O[0] - H[0], K[1] - O[1]) / (O[0] - H[0])).toBeCloseTo(
      BOARD.ficelle.line / BOARD.ficelle.ground,
      2,
    );
  });

  it('key 1 — a garden of 67 m²: its side lies between 8 m and 9 m, and is 8,2 m to the tenth; half the area falls', () => {
    const j = step('jardin');
    expect(wholeAround(67)).toEqual([8, 9]);
    expect(j.answer.map(plain)).toEqual(['entre 8 m et 9 m']);
    for (const o of j.options) {
      const { lo, hi } = readCard(o);
      expect(j.answer.includes(o), o).toBe(lo ** 2 < 67 && 67 < hi ** 2 && hi === lo + 1);
    }
    expect(j.options.map(plain)).toEqual(['entre 8 m et 9 m', 'entre 33 m et 34 m', 'entre 9 m et 10 m']); // 67 ÷ 2 = 33,5
    expect(j.after).toContain('$8^{2} = 64$ et $9^{2} = 81$');
    const d = step('dixieme');
    expect(roundApart(67, 1)).toBe(8.2);
    expect(d.answer).toEqual(['8,2 m']);
    for (const o of d.options) expect(d.answer.includes(o), o).toBe(readCard(o).value === roundApart(67, 1));
    // the square nearest to 67 among the tenths is that of the rounding (8,1² = 65,61; 8,2² = 67,24; 8,3² = 68,89)
    const near = [8.1, 8.2, 8.3].sort((x, y) => Math.abs(cents(x) ** 2 - 670000) - Math.abs(cents(y) ** 2 - 670000))[0];
    expect(near).toBe(8.2);
    expect([8.1, 8.2, 8.3, 33.5].some((v) => squareIsExactly(v, 67))).toBe(false); // no decimal: √67 is written √67
    expect(d.after).toContain('$8{,}1^{2} = 65{,}61$ et $8{,}2^{2} = 67{,}24$');
    expect(d.after).toContain('$\\sqrt{67}$ m');
    expect(FACTS.jardin).toEqual({ between: [8, 9], tenth: 8.2 });
  });

  it('key 2 — the ramp: x² = 10² + 3² = 109, x = √109 m; the kite: h² = 169 − 81 = 88, h = √88 m', () => {
    const r = step('rampe');
    expect(10 ** 2 + 3 ** 2).toBe(109);
    expect(r.answer.map(plain)).toEqual(['√109 m']);
    expect(r.options.map(plain)).toEqual(['13 m', '√109 m', '109 m', '√13 m']);
    for (const o of r.options) expect(r.answer.includes(o), o).toBe(readCard(o).root === 109);
    expect(r.after).toContain('$x^{2} = 10^{2} + 3^{2} = 100 + 9 = 109$');
    expect(r.after).toContain('$13^{2} = 169$, pas 109');
    const e = step('ficelle');
    expect(13 ** 2 - 9 ** 2).toBe(88);
    expect(e.answer.map(plain)).toEqual(['√88 m']);
    expect(e.options.map(plain)).toEqual(['√250 m', '√88 m', '4 m', '88 m']);
    expect(readCard('√250 m').value).toBeGreaterThan(BOARD.ficelle.line); // higher than the line is long
    expect(e.after).toContain('$h^{2} = 169 - 81 = 88$');
    expect(FACTS.rampe.square).toBe(109);
    expect(FACTS.ficelle.square).toBe(88);
  });

  it('key 3 — √88 to the tenth is 9,4 m (9,3 cuts, 9,38 has two digits); the plan writes √43 m, the only exact one', () => {
    const a = step('arrondi');
    expect(roundApart(88, 1)).toBe(9.4);
    expect(a.answer).toEqual(['9,4 m']);
    expect(a.options).toEqual(['9,4 m', '9,3 m', '9,38 m']);
    expect(roundApart(88, 2)).toBe(9.38);
    expect(a.after).toContain('$9{,}3^{2} = 86{,}49$ et $9{,}4^{2} = 88{,}36$');
    expect(a.after).toContain('9{,}38\\ldots');
    expect(FACTS.arrondi).toEqual({ tenth: 9.4, cut: 9.3 });
    const p = step('plan');
    expect(p.answer.map(plain)).toEqual(['√43 m']);
    expect(p.options.map(plain)).toEqual(['√43 m', '6,6 m', '6,56 m', '21,5 m']);
    for (const o of p.options.slice(1)) expect(squareIsExactly(readCard(o).value, 43), o).toBe(false);
    expect([roundApart(43, 1), roundApart(43, 2)]).toEqual([6.6, 6.56]);
    expect(p.after).toContain('$6{,}6^{2} = 43{,}56$ et $6{,}56^{2} = 43{,}033\\,6$');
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
    expect(station).not.toMatch(/planche|tient|effondre|toise|dalle/);
  });

  it('writes French: typography and agreement of every sentence of the script', () => {
    for (const t of stringsIn(SCRIPT)) {
      expect(typographyErrors(t), t).toEqual([]);
      expect(agreementErrors(t), t).toEqual([]);
    }
  });

  it('uses lengths of its own: none of the student’s squares and cables, none the bank writes', () => {
    // (the opening situation quotes the world's first square on purpose: `SITUATION`, not in `BOARD`, not checked here)
    const world = [
      ...SQUARES.map((s) => s.area),
      ...[...CABLES, ...ORDERS].map((c) => c.area ?? c.dx ** 2 + c.dy ** 2),
      W1.area,
      W2.dx ** 2 + W2.dy ** 2,
      W3.area,
      PHONE.dx ** 2 + PHONE.dy ** 2,
    ];
    expect(world).toEqual(expect.arrayContaining([30, 12, 55, 20, 34, 61, 13, 50, 40, 45, 65, 90]));
    const own = [BOARD.jardin.area, FACTS.rampe.square, FACTS.ficelle.square, BOARD.plan.area];
    for (const n of own) expect(world, `${n}`).not.toContain(n);
    const flat = readBank('racine-carree-en-probleme')
      .sheets.map((x) => x.text.replace(/\\\\/g, '\\'))
      .join('\n');
    for (const n of [...own, 137, 83, 113, 59]) expect(flat.includes(`\\sqrt{${n}}`), `√${n} in the bank`).toBe(false);
  });
});

describe('La racine carrée en problème — the tablets of the student’s world', () => {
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

describe('La racine carrée en problème — the written memo', () => {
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

  it('opens on the board’s situation, then three more openings, each drawn by its own figure, numbers true', () => {
    expect(MEMO.openings).toHaveLength(4);
    expect(MEMO.openings.filter((o) => o.board).map((o) => o.id)).toEqual(['potager']);
    expect(new Set(MEMO.openings.map((o) => o.kind)).size).toBe(4);
    // the board's opening IS the board's first step: its title, its numbers, its question, its figure
    const [first] = MEMO.openings;
    const s0 = steps[0];
    expect(first.title).toBe(s0.title);
    expect(first.story).toBe(s0.text);
    expect(first.ask).toBe(s0.question);
    expect(first.story).toContain(`$${SITUATION.area}$ m²`);
    expect(first.figure).toEqual(s0.figure);
    expect(segLabels(first.figure)).toEqual(['?']); // the side found is never on it
    expect(wholeAround(SITUATION.area)).toEqual([5, 6]);
    expect(first.why).toContain('$5^{2} = 25$ et $6^{2} = 36$');
    expect(first.why).toContain('$5{,}4^{2} = 29{,}16$ et $5{,}5^{2} = 30{,}25$');
    expect(SITUATION.area / 2).toBe(15);
    expect(first.expect).toContain('$15$ m');
    for (const o of MEMO.openings) {
      expect(validateGeoFigure(o.figure), o.id).toEqual([]);
      expect(openingFacts(o).a, o.id).toBeNull();
    }
    expect(MEMO.openings[1].figure).toEqual(step('jardin').figure);
    const { terrain, bache } = OPENING_NUMBERS;
    const d2 = terrain.width ** 2 + terrain.height ** 2;
    expect(d2).toBe(137);
    expect(wholeAround(d2)).toEqual([11, 12]);
    expect(roundApart(d2, 1)).toBe(11.7);
    expect(terrain.width + terrain.height).toBe(15); // « trouvent 15 m »
    expect(MEMO.openings[2].why).toContain('$d^{2} = 11^{2} + 4^{2} = 137$');
    expect(wholeAround(bache.area)).toEqual([2, 3]);
    expect(roundApart(bache.area, 2)).toBe(2.83);
    expect(bache.area / 2).toBe(4); // « Certains répondent 4 m »
    expect(MEMO.openings[3].why).toContain('$2{,}83$ m');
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
  });

  it('writes only true equalities: the criteria, the exit ticket, the extension', () => {
    const [c1, c2, c3] = MEMO.criteria.map((x) => x.check);
    expect(wholeAround(c1.area)).toEqual(c1.between);
    expect(roundApart(c1.area, 1)).toBe(c1.tenth);
    expect(c2.a ** 2 + c2.b ** 2).toBe(c2.square);
    expect(roundApart(c3.area, 2)).toBe(c3.hundredth);
    const [x1, x2, x3] = MEMO.exit.map((x) => x.check);
    expect(wholeAround(x1.area)).toEqual(x1.between);
    expect(roundApart(x1.area, 1)).toBe(x1.tenth);
    expect(x2.a ** 2 + x2.b ** 2).toBe(x2.square);
    expect(roundApart(x2.square, 1)).toBe(x2.tenth);
    expect(roundApart(x3.area, 2)).toBe(x3.hundredth);
    const { between200, diagonalSquare, wholeRoots } = MEMO.extendCheck;
    expect(wholeAround(200)).toEqual(between200);
    expect(1 ** 2 + 1 ** 2).toBe(diagonalSquare);
    expect(Array.from({ length: 100 }, (_, i) => i + 1).filter((n) => wholeAround(n)[0] ** 2 === n)).toHaveLength(
      wholeRoots,
    );
    expect(MEMO.written[0]).toContain('$8^{2} = 64 < 67 < 81 = 9^{2}$');
    expect(MEMO.written[1]).toContain('$x^{2} = 10^{2} + 3^{2} = 109$');
    expect(MEMO.written[2]).toContain('$\\sqrt{43} \\approx 6{,}56$ m');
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

describe('La racine carrée en problème — the class test (content/class-tests/3e)', () => {
  const all = [...CLASS_TEST.start, ...CLASS_TEST.end, ...CLASS_TEST.pool];
  /** A LaTeX number read back, apart: « $\\sqrt{9 + 16}$ », « $1{,}41$ », « $\\sqrt{130}$ cm ». */
  const readTex = (t) => {
    const js = t
      .replace(/\$/g, '')
      .replace(/ ?(cm|m)$/, '')
      .replace(/\\sqrt\{([^{}]*)\}/g, 'Math.sqrt($1)')
      .replace(/\{,\}/g, '.');
    if (!/^(Math\.sqrt|[\d\s.+()])+$/.test(js)) throw new Error(`cannot read « ${t} »`);
    return Function(`return (${js});`)();
  };
  const near = (x, y) => Math.abs(x - y) < 1e-9;
  /** The right answer of each check, computed apart (squares climbed, never a square root but to compare). */
  const truth = (c) =>
    ({
      root: () => roundApart(c.area, 6),
      square: () => Number((c.n * c.n).toFixed(6)),
      hypSq: () => c.a ** 2 + c.b ** 2,
      legSq: () => c.c ** 2 - c.a ** 2,
      whole: () => wholeAround(c.area)[0] ** 2 === c.area,
      round: () => roundApart(c.area, c.digits),
      leg: () => Math.sqrt(c.c ** 2 - c.a ** 2),
      hyp: () => Math.sqrt(c.a ** 2 + c.b ** 2),
    })[c.type]?.();

  it('has its shape: ids, items, two teasers each paired at the end, what the server accepts', () => {
    expect(CLASS_TEST).toMatchObject({ lesson: 'racine-carree-en-probleme', grade: '3e', version: 1 });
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
      expect(['4e.m1.r05', '4e.m4.r05', '3e.m1.r04'], q.id).toContain(q.item);
      expect(q.check?.type, q.id).toBeTruthy();
      for (const t of [q.text, ...(q.options ?? [])]) {
        expect(typographyErrors(t), `${q.id}: ${t}`).toEqual([]);
        expect(t, q.id).not.toMatch(/\bfaux\b/i);
      }
    }
    for (const q of CLASS_TEST.start.filter((x) => !x.teaser)) expect(q.item, q.id).not.toBe('3e.m1.r04');
    for (const q of CLASS_TEST.start.filter((x) => x.teaser)) expect(q.item, q.id).toBe('3e.m1.r04');
  });

  it('every answer is computed again here, by comparing squares', () => {
    for (const q of all) {
      const c = q.check;
      if (c.type === 'equals') expect(q.answer, q.id).toBe(near(readTex(c.left), readTex(c.right)));
      else if (c.type === 'between') {
        const fit = (o) => {
          const [, lo, hi] = /^entre (\d+) et (\d+)$/.exec(o).map(Number);
          return hi === lo + 1 && lo ** 2 < c.area && c.area < hi ** 2;
        };
        expect(q.options.filter(fit), q.id).toHaveLength(1);
        expect(fit(q.options[q.answer]), q.id).toBe(true);
      } else if (c.type === 'exact') {
        // exact: its square is the area itself — √a by its definition, a decimal only if its square (in hundredths) is
        const fit = (o) => {
          const root = /\\sqrt\{(\d+)\}/.exec(o);
          return root ? Number(root[1]) === c.area : squareIsExactly(readTex(o), c.area);
        };
        expect(q.options.filter(fit), q.id).toHaveLength(1);
        expect(fit(q.options[q.answer]), q.id).toBe(true);
      } else if (q.kind === 'choice') {
        const fit = (o) => near(readTex(o), truth(c));
        expect(q.options.filter(fit), q.id).toHaveLength(1);
        expect(fit(q.options[q.answer]), q.id).toBe(true);
      } else if (q.kind === 'truefalse') expect(q.answer, q.id).toBe(truth(c));
      else expect(near(q.answer, truth(c)), `${q.id}: ${truth(c)}`).toBe(true);
    }
    // a number answered to a precision: its square sits within half a step of the area, the squares say so
    for (const q of all.filter((x) => x.check.type === 'round')) {
      const u = 10 ** q.check.digits;
      const k = Math.round(q.answer * u);
      expect((2 * k - 1) ** 2 <= 4 * q.check.area * u * u && 4 * q.check.area * u * u < (2 * k + 1) ** 2, q.id).toBe(
        true,
      );
    }
  });
});
