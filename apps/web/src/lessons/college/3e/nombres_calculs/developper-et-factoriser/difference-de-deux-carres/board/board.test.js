import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { SCRIPT, BOARD, KEYS, FACTS, lin, quad, prod, tilesOf, root } from './script';
import { MEMO, MEMO_FACTS } from './memo';
import { lesson } from '../world';
import { MOMENTS } from '../../../../../../../features/classSession/boardLessons';
import { openingFacts, partKeys } from '../../../../../../../features/classSession/lessonMemos';
import {
  askProof,
  askHeld,
  askRight,
  askWords,
  groupsOf as railGroups,
  situationProof,
  boardAskOf,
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

/** « La leçon au tableau » of lesson 3 of « Développer et factoriser »: every number the board says is computed here. */
const KINDS = ['situation', 'ask', 'name', 'trace'];
const steps = SCRIPT.steps;
const asks = steps.filter((s) => s.kind === 'ask');
const names = steps.filter((s) => s.kind === 'name');
const step = (id) => steps.find((s) => s.id === id);

/** Computed APART: a product is evaluated factor by factor at several values of x, never expanded by the script. */
const XS = [-3, -1, 0, 1, 2, 5];
const atLin = ([a, b], x) => a * x + b;
const atQuad = ([a, b, c], x) => a * x * x + b * x + c;
const expands = ([u, v], q) => XS.every((x) => atLin(u, x) * atLin(v, x) === atQuad(q, x));
/** The coefficients read back from three values. */
const coeffs = ([u, v]) => {
  const f = (x) => atLin(u, x) * atLin(v, x);
  const c = f(0);
  const a = (f(1) + f(-1) - 2 * c) / 2;
  return [a, f(1) - a - c, c];
};
const card = (s) => Number(String(s).replace('−', '-'));
/** The area of a polygon of a figure (the shoelace formula on its corners). */
const area = (fig, poly) => {
  const p = poly.points.map((n) => fig.points[n]);
  return Math.abs(p.reduce((s, [x, y], i) => s + x * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * y, 0)) / 2;
};

/** The words of each key's NAME: none may stand on the board before its naming station. */
const FORBIDDEN = {
  'somme-difference': ['somme × différence', 'produit somme', 'clé'],
  factoriser: ['factoris'],
  carres: ['identité', 'double produit', 'clé des carrés'],
};

describe('Factoriser une différence de deux carrés — the script of the lesson on the board', () => {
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
    expect(railGroups(SCRIPT)).toHaveLength(KEYS.length + 1);
  });

  it('opens on the yard’s own situation, in its letters: the terrace a², its pond b², ONE pallet? — never a bridge', () => {
    const s = steps[0];
    expect(s.kind).toBe('situation');
    expect(steps.filter((x) => x.kind === 'situation')).toHaveLength(1);
    expect(s.bridge).toBeUndefined();
    expect(situationProof(s, boardAskOf(lesson, 'judo-tournament'))).toBe('none');
    // the yard's story says the same things: a square terrace of side a, a square pond of side b, a² − b² left
    const yard = readFileSync(new URL('../world/yard.js', import.meta.url), 'utf8');
    for (const w of ['terrasse CARRÉE de côté a', 'bassin carré de côté b', 'palettes rectangulaires', 'a² − b²'])
      expect(yard, w).toContain(w);
    expect(s.text).toContain('terrasse CARRÉE de côté $a$');
    expect(s.text).toContain('bassin carré de côté $b$');
    expect(s.facts.at(-1)).toContain('$a^{2} - b^{2}$');
    // the figure: the terrace and its dug pond, the rectangle looked for is not drawn
    const f = s.figure;
    expect(validateGeoFigure(f)).toEqual([]);
    expect(boardFigure(f)?.kind).toBe('plane');
    expect(f.polygons.map((p) => p.tone)).toEqual(['indigo', 'rose']);
    const len = (p, q) => Math.hypot(f.points[q][0] - f.points[p][0], f.points[q][1] - f.points[p][1]);
    expect(len('A', 'B')).toBe(len('B', 'C')); // a square terrace
    expect(len('G', 'F')).toBe(len('F', 'C')); // a square pond
    // no `after`: the class answers it with key 2 (the pond's station proves the ONE rectangle)
    expect(s.after).toBeUndefined();
  });

  it('every ask CARRIES its figure: no plank bridge under its cards, a card agrees when it is the answer', () => {
    for (const s of asks) {
      expect(validateGeoFigure(s.figure), s.id).toEqual([]);
      expect(boardFigure(s.figure)?.kind, s.id).toBe('plane');
      expect(askProof(s, lesson.boardAsk), s.id).toBe('none');
      expect(s.options.length, s.id).toBeLessThanOrEqual(6);
      expect(new Set(s.options).size, s.id).toBe(s.options.length);
      expect(s.answer, s.id).toHaveLength(1);
      for (const o of s.options) expect(askHeld(s, o, 'none'), `${s.id}: ${o}`).toBe(s.answer.includes(o));
      expect(askRight(s, s.answer)).toBe(true);
      expect(s.after, s.id).toBeTruthy();
      // the question goes through MathText (LessonBoard › Ask, `mathy`): a letter is written `$b$`, its formulas closed
      expect(s.question.split('$').length % 2, s.id).toBe(1);
      for (const t of [...s.options, ...stringsIn(askWords(s))]) expect(t, s.id).not.toMatch(/\$|\\/);
      expect(stringsIn(askWords(s)).join(' ')).not.toMatch(/planche|tient|effondre/i);
    }
  });

  it('tiles each terrace with what its expansion holds: squares, strips and small slabs counted with their signs', () => {
    const sides = {
      'somme-difference': BOARD.pair,
      'trois-x': BOARD.wide,
      'carre-somme': [BOARD.sum, BOARD.sum],
      'carre-difference': [BOARD.diff, BOARD.diff],
    };
    const length = ([a, b]) => Math.abs(a) + Math.abs(b);
    const label = (k, tail) => `${k < 0 ? '−' : ''}${Math.abs(k) === 1 && tail ? '' : Math.abs(k)}${tail}`;
    for (const [id, sv] of Object.entries(sides)) {
      // before the check: the term blocks only — no slab, no hatch, one tone, each side labelled part by part (A12)
      const b = step(id).figure;
      expect(validateGeoFigure(b), id).toEqual([]);
      expect(b.polygons, id).toHaveLength(4);
      expect(new Set(b.polygons.map((p) => p.tone)), id).toEqual(new Set(['sky']));
      expect(b.segments, id).toHaveLength(16);
      expect(
        b.segments
          .filter((g) => g.label)
          .map((g) => g.label)
          .sort(),
        id,
      ).toEqual([label(sv[0][0], 'x'), label(sv[0][1], ''), label(sv[1][0], 'x'), label(sv[1][1], '')].sort());
      // once checked: the terrace tiled
      const f = step(id).figureAfter;
      expect(f.polygons, id).toHaveLength(length(sv[0]) * length(sv[1]));
      expect([...f.hidden].sort(), id).toEqual(Object.keys(f.points).sort());
      expect(Object.values(tilesOf(sv)), id).toEqual(coeffs(sv));
    }
  });

  it('writes the expressions as LaTeX', () => {
    expect(quad([1, 0, -25])).toBe('x^{2} - 25');
    expect(quad([4, 12, 9])).toBe('4x^{2} + 12x + 9');
    expect(prod(BOARD.pair)).toBe('(2x + 1)(2x - 1)');
    expect(lin([1, -6])).toBe('x - 6');
    expect(root(81)).toBe(9);
    expect(root(80)).toBe(null);
  });

  it('key 1 — (2x + 1)(2x − 1): no strip is left, 4x² − 1; (3x + 7)(3x − 7) = 9x² − 49', () => {
    expect(expands(BOARD.pair, FACTS.pair.out)).toBe(true);
    expect(coeffs(BOARD.pair)).toEqual([4, 0, -1]);
    expect(step('somme-difference').answer).toEqual(['0']);
    expect(step('somme-difference').after).toContain('= 4x^{2} - 2x + 2x - 1 = 4x^{2} - 1$');
    expect(expands(BOARD.wide, FACTS.wide.out)).toBe(true);
    expect(card(step('trois-x').answer[0])).toBe(coeffs(BOARD.wide)[2]);
    expect(card(step('trois-x').answer[0])).toBe(-49);
    expect(step('trois-x').after).toContain('= 9x^{2} - 49$, soit $(3x)^{2} - 7^{2}$');
  });

  it('key 2 — the pond: what is left, 105 m², makes ONE rectangle 15 by 7; 4x² − 81 has b = 9', () => {
    const { a, b } = BOARD.pond;
    const s = step('bassin');
    // the figures, measured: the terrace without its pond, and the one rectangle, hold the same area
    const left = s.figure.polygons.filter((p) => p.tone === 'indigo').reduce((t, p) => t + area(s.figure, p), 0);
    const pond = s.figure.polygons.filter((p) => p.tone === 'rose').reduce((t, p) => t + area(s.figure, p), 0);
    const after = s.figureAfter.polygons.reduce((t, p) => t + area(s.figureAfter, p), 0);
    expect(left + pond).toBeCloseTo(a * a, 9);
    expect(pond).toBeCloseTo(b * b, 9);
    expect(after).toBeCloseTo(left, 9);
    const xs = Object.values(s.figureAfter.points).map((p) => p[0]);
    const ys = Object.values(s.figureAfter.points).map((p) => p[1]);
    expect(Math.max(...xs) - Math.min(...xs)).toBe(15);
    expect(Math.max(...ys) - Math.min(...ys)).toBe(7);
    expect(FACTS.pond).toEqual({ left: 105, long: 15, wide: 7 });
    expect(s.answer).toEqual(['15']);
    expect(s.after).toContain('= 15 \\times 7 = 105$');
    // the figure before the check does not show the rectangle (A12)
    expect(s.figure.polygons).toHaveLength(3);
    const p = step('une-palette');
    expect(p.answer).toEqual(['9']);
    expect(9 * 9).toBe(BOARD.factor.b2);
    expect(
      expands(
        [
          [2, 9],
          [2, -9],
        ],
        [4, 0, -81],
      ),
    ).toBe(true);
  });

  it('key 3 — (3x + 1)² orders 6 strips; (x − 8)² has + 64 small slabs', () => {
    const S = BOARD.sum;
    expect(expands([S, S], FACTS.sum.out)).toBe(true);
    expect(coeffs([S, S])).toEqual([9, 6, 1]);
    expect(step('carre-somme').answer).toEqual(['6']);
    expect(step('carre-somme').after).toContain('= (3x)^{2} + 2 \\times 3x \\times 1 + 1^{2} = 9x^{2} + 6x + 1$');
    const E = BOARD.diff;
    expect(expands([E, E], FACTS.diff.out)).toBe(true);
    expect(card(step('carre-difference').answer[0])).toBe(coeffs([E, E])[2]);
    expect(card(step('carre-difference').answer[0])).toBe(64);
    expect(step('carre-difference').after).toContain('= x^{2} - 16x + 64$');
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
      const at0 = steps.indexOf(n);
      const before = stringsIn(steps.slice(0, at0).map(({ figure, figureAfter, ...rest }) => rest))
        .join(' ')
        .toLowerCase();
      for (const w of FORBIDDEN[n.tablet]) expect(before, `${n.tablet}: « ${w} »`).not.toContain(w);
    });
    const station = stringsIn(asks.map((s) => askWords(s)))
      .join(' ')
      .toLowerCase();
    for (const w of Object.values(FORBIDDEN).flat()) expect(station, w).not.toContain(w);
  });

  it('writes French: typography and agreement of every sentence of the script', () => {
    for (const t of stringsIn(SCRIPT)) {
      expect(typographyErrors(t), t).toEqual([]);
      expect(agreementErrors(t), t).toEqual([]);
      expect(t, t).not.toMatch(/\bfaux\b/i);
    }
  });

  it('asks calculations of its own: none of the exercise bank, the yard, the revision page or the knowledge sheets', () => {
    const norm = (s) =>
      s
        .replace(/\\\\/g, '\\')
        .replace(/\\,|\s|\$|\{|\}/g, '')
        .replace(/[−–]/g, '-')
        .replace(/²/g, '^2');
    const bank = readBank('difference-de-deux-carres')
      .sheets.map((x) => norm(x.text))
      .join('\n');
    const own = ['../world/yard.js', '../world/rounds.js', '../revision.js', '../world/knowledge.js']
      .map((f) => norm(readFileSync(new URL(f, import.meta.url), 'utf8')))
      .join('\n');
    const { exit: X } = MEMO_FACTS;
    // the opening situation is in letters (the yard's story, quoted on purpose): it holds no number to check here
    const asked = [...FACTS.asked, `x^{2} - ${X.factor}`, prod(X.pair), `(${lin(X.square)})^{2}`];
    const met = asked.flatMap((t) => {
      const re = new RegExp(`(?<![0-9])${norm(t).replace(/[+\-()^]/g, (m) => `\\${m}`)}(?![0-9])`);
      return [re.test(bank) ? `${t} in the bank` : null, re.test(own) ? `${t} in the lesson` : null];
    });
    expect(met.filter(Boolean)).toEqual([]);
    // the check is not blind: it finds what the bank writes
    expect(new RegExp(norm('x^{2} - 64').replace(/[+\-()^]/g, (m) => `\\${m}`)).test(bank)).toBe(true);
  });
});

describe('Factoriser une différence de deux carrés — the tablets of the student’s yard', () => {
  it('every tablet the board names exists in the yard, with its title, its lines and its recalled words', () => {
    // the board's naming card and copybook also read `math` and `notes` (LessonBoard.jsx › Name, Trace): the yard's keys
    // give them (`world/yard.js`), an example with what it says
    const rules = lesson.rules;
    for (const id of KEYS) {
      expect(rules[id].title, id).toBeTruthy();
      expect(rules[id].lines.length, id).toBeGreaterThan(0);
      expect(rules[id].math?.length, id).toBeGreaterThan(0);
      expect(rules[id].notes?.length, id).toBe(rules[id].math.length);
      for (const t of rules[id].notes) expect(typographyErrors(t), t).toEqual([]);
    }
    expect(names.every((s) => s.recall?.length)).toBe(true);
    for (const n of names) {
      const t = rules[n.tablet];
      const text = [...t.lines, ...(t.list ?? [])].join(' ');
      for (const w of n.recall) expect(text, `${n.tablet}: « ${w} » in its lines`).toContain(w);
    }
  });
});

describe('Factoriser une différence de deux carrés — the written memo', () => {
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

  it('proposes five openings, each drawn, the board’s FIRST: its own situation word for word, numbers true', () => {
    expect(MEMO.openings).toHaveLength(5);
    expect(MEMO.openings.filter((o) => o.board).map((o) => o.id)).toEqual(['terrasse-bassin']);
    const [first] = MEMO.openings;
    const sit = step('situation');
    expect(first.title).toBe(sit.title);
    expect(first.ask).toBe(sit.question);
    for (const l of ['$a$', '$b$']) expect(first.story).toContain(l);
    // its figure: the terrace and its pond only — the rectangle looked for is not on it
    expect(first.figure).toEqual(sit.figure);
    expect(first.why).toContain('$a^{2} - b^{2} = (a + b)(a - b)$');
    expect(MEMO.openings[1].figure).toEqual(step('bassin').figure);
    expect(MEMO.openings[1].title).toBe(step('bassin').title);
    for (const o of MEMO.openings) {
      expect(validateGeoFigure(o.figure), o.id).toEqual([]);
      expect(openingFacts(o).a, o.id).toBe(null);
      for (const k of ['title', 'story', 'ask', 'why', 'expect']) expect(o[k], `${o.id}.${k}`).toBeTruthy();
    }
    const { heart: h, grow: g, slip } = MEMO_FACTS;
    expect((h.a + h.b) * (h.a - h.b)).toBe(1596);
    expect(MEMO.openings[2].why).toContain('= 1\\,596$');
    expect(XS.every((x) => (x + g) ** 2 - x * x === 2 * g * x + g * g)).toBe(true);
    expect(MEMO.openings[3].why).toContain('= 14x + 49$');
    expect((1 + slip.side[1]) ** 2).toBe(16);
    expect(atQuad(slip.claimed, 1)).toBe(10);
  });

  it('anticipates answers (right and wrong) with a question to check and one to push forward', () => {
    expect(MEMO.anticipated.filter((a) => a.kind === 'miss').length).toBeGreaterThanOrEqual(3);
    expect(MEMO.anticipated.some((a) => a.kind === 'right')).toBe(true);
    for (const a of MEMO.anticipated) {
      expect(a.assess, a.says).toBeTruthy();
      expect(a.advance, a.says).toBeTruthy();
      expect(a.assess).not.toBe(a.advance);
    }
    const S = BOARD.sum;
    const E = BOARD.diff;
    expect(expands([S, S], [9, 0, 1])).toBe(false);
    expect(expands([E, E], [1, -16, -64])).toBe(false);
    expect(
      expands(
        [
          [2, 81],
          [2, -81],
        ],
        [4, 0, -81],
      ),
    ).toBe(false);
    expect(
      expands(
        [
          [1, 6],
          [1, -6],
        ],
        [1, 0, 36],
      ),
    ).toBe(false);
  });

  it('writes only true equalities: the criteria, the exit ticket, the extension', () => {
    for (const c of [...MEMO.criteria, ...MEMO.exit].map((x) => x.check)) expect(expands(c.product, c.out)).toBe(true);
    expect(MEMO.exit[0].a).toContain('= (x + 13)(x - 13)$');
    expect(MEMO.exit[1].a).toContain('= 36x^{2} - 1$');
    expect(MEMO.exit[2].a).toContain('= x^{2} + 22x + 121$');
    const { squares, product, factor } = MEMO.extendCheck;
    expect(squares).toBe((102 + 98) * (102 - 98));
    expect(product).toBe(50 * 50 - 3 * 3);
    expect(XS.every((x) => (x + 2) ** 2 - 25 === (x + factor[0]) * (x + factor[1]))).toBe(true);
  });

  it('writes French to the teacher: typography and agreement of every sentence', () => {
    for (const t of stringsIn(MEMO)) {
      expect(typographyErrors(t), t).toEqual([]);
      expect(agreementErrors(t), t).toEqual([]);
      expect(t, t).not.toMatch(/\bfaux\b/i);
    }
    for (const p of MEMO.phases) expect(`${p.teacher} ${p.watch}`, p.moment).not.toMatch(/\b(tu|ton|ta|tes)\b/);
    expect(MEMO.phases.find((p) => p.moment === 'start').teacher).toMatch(/^Vous /);
  });
});
