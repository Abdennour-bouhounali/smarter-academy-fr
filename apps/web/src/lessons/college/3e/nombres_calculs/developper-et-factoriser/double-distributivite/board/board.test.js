import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { SCRIPT, BOARD, KEYS, FACTS, OPENING, lin, quad, prod, tilesOf, bandsOf } from './script';
import { TERRACE } from '../world/yard';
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
  denseTablet,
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

/** « La leçon au tableau » of lesson 2 of « Développer et factoriser »: every number the board says is computed here. */
const KINDS = ['situation', 'ask', 'name', 'trace'];
const steps = SCRIPT.steps;
const asks = steps.filter((s) => s.kind === 'ask');
const names = steps.filter((s) => s.kind === 'name');
const step = (id) => steps.find((s) => s.id === id);

/** Computed APART: a product is evaluated factor by factor at several values of x, never expanded by the script. */
const XS = [-3, -1, 0, 1, 2, 5];
const atLin = ([a, b], x) => a * x + b;
const atQuad = ([a, b, c], x) => a * x * x + b * x + c;
/** A quadratic is the expansion of a product when they agree on every value tried (three values would do). */
const expands = ([u, v], q) => XS.every((x) => atLin(u, x) * atLin(v, x) === atQuad(q, x));
/** The coefficients read back from three values (a, b, c of a·x² + b·x + c, without expanding). */
const coeffs = ([u, v]) => {
  const f = (x) => atLin(u, x) * atLin(v, x);
  const c = f(0);
  const a = (f(1) + f(-1) - 2 * c) / 2;
  return [a, f(1) - a - c, c];
};
const card = (s) => Number(String(s).replace('−', '-'));

/** The words of each key's NAME: none may stand on the board before its naming station. */
const FORBIDDEN = {
  'quatre-produits': ['quatre produits', 'clé'],
  preuve: ['preuve', 'prouv'],
  signes: ['moins par moins', 'règle des signes'],
  controle: ['contrôl', 'réfut', 'ne prouve rien'],
};

describe('Développer un produit de deux sommes — the script of the lesson on the board', () => {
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

  it('opens on the yard’s own situation: the terrace x + 3 by x + 2, x not chosen — a plain card, never a bridge', () => {
    const s = steps[0];
    expect(s.kind).toBe('situation');
    expect(steps.filter((x) => x.kind === 'situation')).toHaveLength(1);
    expect(s.bridge).toBeUndefined();
    expect(situationProof(s, boardAskOf(lesson, 'cake-frame'))).toBe('none');
    // the yard's numbers, read from the yard itself
    expect(OPENING.map(([, b]) => b)).toEqual(TERRACE);
    expect(OPENING.every(([a]) => a === 1)).toBe(true);
    expect(s.text).toContain('$x + 3$ mètres sur $x + 2$ mètres');
    expect(s.facts).toHaveLength(3);
    // the figure: the outline only, its sides labelled — no slab on it (the answer is not drawn)
    expect(validateGeoFigure(s.figure)).toEqual([]);
    expect(boardFigure(s.figure)?.kind).toBe('plane');
    expect(s.figure.polygons).toHaveLength(1);
    expect(s.figure.segments.filter((g) => g.label).map((g) => g.label)).toEqual(['x + 3', 'x + 2']);
    // what the class finds, computed apart
    expect(expands(OPENING, FACTS.opening.out)).toBe(true);
    expect(coeffs(OPENING)).toEqual([1, 5, 6]);
    expect(s.after).toContain('$(x + 3)(x + 2) = x^{2} + 5x + 6$');
    expect(s.after).toContain('5 bandes et 6 dalles');
  });

  it('every ask CARRIES its figure (the terrace tiled): no plank bridge under its cards, a card agrees when it is an answer', () => {
    for (const s of asks) {
      expect(validateGeoFigure(s.figure), s.id).toEqual([]);
      expect(boardFigure(s.figure)?.kind, s.id).toBe('plane');
      expect(askProof(s, lesson.boardAsk), s.id).toBe('none');
      expect(s.options.length, s.id).toBeLessThanOrEqual(6);
      expect(new Set(s.options).size, s.id).toBe(s.options.length);
      expect(s.answer.length, s.id).toBeGreaterThan(0);
      expect(s.answer.length, `${s.id}: something is not an answer`).toBeLessThan(s.options.length);
      for (const o of s.options) expect(askHeld(s, o, 'none'), `${s.id}: ${o}`).toBe(s.answer.includes(o));
      expect(askRight(s, s.answer)).toBe(true);
      expect(s.after, s.id).toBeTruthy();
      // the question goes through MathText (LessonBoard › Ask, `mathy`): a letter is written `$b$`, its formulas closed
      expect(s.question.split('$').length % 2, s.id).toBe(1);
      for (const t of [...s.options, ...stringsIn(askWords(s))]) expect(t, s.id).not.toMatch(/\$|\\/);
      expect(stringsIn(askWords(s)).join(' ')).not.toMatch(/planche|tient|effondre/i);
    }
  });

  it('before the check, shows each terrace in its term blocks only: no slab, no hatch, one tone, sides labelled', () => {
    const sides = {
      terrasse: BOARD.terrace,
      'terrasse-longue': BOARD.long,
      'deux-coupes': BOARD.cut,
      'un-moins': BOARD.minus,
      'deux-moins': BOARD.both,
      controle: BOARD.check.product,
    };
    const parts = ([, b]) => (b === 0 ? 1 : 2);
    const label = (k, tail) => `${k < 0 ? '−' : ''}${Math.abs(k) === 1 && tail ? '' : Math.abs(k)}${tail}`;
    for (const [id, [u, v]] of Object.entries(sides)) {
      const f = step(id).figure;
      expect(validateGeoFigure(f), id).toEqual([]);
      expect(f.polygons, id).toHaveLength(parts(u) * parts(v));
      expect(new Set(f.polygons.map((p) => p.tone)), id).toEqual(new Set(['sky']));
      // four edges a block, no diagonal: nothing is marked « à retirer » before the check
      expect(f.segments, id).toHaveLength(4 * f.polygons.length);
      expect(
        f.segments
          .filter((g) => g.label)
          .map((g) => g.label)
          .sort(),
        id,
      ).toEqual([label(u[0], 'x'), label(u[1], ''), label(v[0], 'x'), label(v[1], '')].sort());
      expect(
        f.segments.filter((g) => g.label),
        id,
      ).toHaveLength(4);
      expect(step(id).figureAfter, id).toBeTruthy();
    }
  });

  it('tiles each terrace slab by slab: a slab for each band of one side and each band of the other, hatched when one is', () => {
    const sides = {
      terrasse: BOARD.terrace,
      'terrasse-longue': BOARD.long,
      'deux-coupes': BOARD.cut,
      'un-moins': BOARD.minus,
      'deux-moins': BOARD.both,
      controle: BOARD.check.product,
    };
    const length = ([a, b]) => Math.abs(a) + Math.abs(b);
    const away = ([u, v]) => {
      const negU = (k) => (k < 0 ? Math.abs(k) : 0);
      const [pu, nu] = [length(u) - negU(u[0]) - negU(u[1]), negU(u[0]) + negU(u[1])];
      const [pv, nv] = [length(v) - negU(v[0]) - negU(v[1]), negU(v[0]) + negU(v[1])];
      return pu * nv + nu * pv;
    };
    for (const [id, sv] of Object.entries(sides)) {
      const f = step(id).figureAfter;
      expect(f.polygons, id).toHaveLength(length(sv[0]) * length(sv[1]));
      expect(
        f.polygons.filter((p) => p.tone === 'rose'),
        id,
      ).toHaveLength(away(sv));
      expect([...f.hidden].sort(), id).toEqual(Object.keys(f.points).sort());
      // what the slabs hold is the expansion: squares, strips and small slabs counted with their signs
      expect(Object.values(tilesOf(sv)), id).toEqual(coeffs(sv));
    }
    expect(bandsOf([2, -1]).map((b) => [b.x, b.neg])).toEqual([
      [true, false],
      [true, false],
      [false, true],
    ]);
  });

  it('writes the expressions as LaTeX', () => {
    expect(lin([2, -1])).toBe('2x - 1');
    expect(quad([1, 8, 12])).toBe('x^{2} + 8x + 12');
    expect(quad([1, 0, -32])).toBe('x^{2} - 32');
    expect(quad([2, -1, 0])).toBe('2x^{2} - x');
    expect(prod(BOARD.terrace)).toBe('(x + 6)(x + 2)');
  });

  it('key 1 — (x + 6)(x + 2) orders 8 strips; (3x + 1)(x + 2) orders 7', () => {
    expect(expands(BOARD.terrace, FACTS.terrace.out)).toBe(true);
    expect(coeffs(BOARD.terrace)).toEqual([1, 8, 12]);
    expect(step('terrasse').answer).toEqual(['8']);
    expect(step('terrasse').after).toContain('= x^{2} + 8x + 12$');
    expect(expands(BOARD.long, FACTS.long.out)).toBe(true);
    expect(coeffs(BOARD.long)).toEqual([3, 7, 2]);
    expect(step('terrasse-longue').answer).toEqual(['7']);
    expect(step('terrasse-longue').after).toContain('= 3x^{2} + 6x + x + 2 = 3x^{2} + 7x + 2$');
  });

  it('key 2 — (x + 3)(x + 7) = x(x + 7) + 3(x + 7): the lower piece gives 21 small slabs', () => {
    const [u, v] = BOARD.cut;
    // the two cuts, computed apart: x·(x + 7) and 3·(x + 7) add up to the product at every value
    expect(XS.every((x) => x * atLin(v, x) + u[1] * atLin(v, x) === atLin(u, x) * atLin(v, x))).toBe(true);
    expect(expands(BOARD.cut, FACTS.cut.out)).toBe(true);
    expect(u[1] * atLin(v, 0)).toBe(21);
    expect(step('deux-coupes').answer).toEqual(['21']);
    expect(step('deux-coupes').after).toContain('= x^{2} + 7x + 3x + 21 = x^{2} + 10x + 21$');
  });

  it('key 3 — (x + 6)(x − 5) leaves 1 strip à poser; (x − 2)(x − 7) has + 14 small slabs', () => {
    expect(expands(BOARD.minus, FACTS.minus.out)).toBe(true);
    expect(coeffs(BOARD.minus)).toEqual([1, 1, -30]);
    expect(step('un-moins').answer).toEqual(['1']);
    expect(step('un-moins').after).toContain('= x^{2} + x - 30$');
    expect(expands(BOARD.both, FACTS.both.out)).toBe(true);
    expect(card(step('deux-moins').answer[0])).toBe(coeffs(BOARD.both)[2]);
    expect(card(step('deux-moins').answer[0])).toBe(14);
  });

  it('key 4 — (x + 4)(x − 8) = x² − 32? every value but 0 shows the slip', () => {
    const { product, claimed, values } = BOARD.check;
    const differs = values.filter((x) => atLin(product[0], x) * atLin(product[1], x) !== atQuad(claimed, x));
    expect(differs).toEqual([1, 2, 5]);
    expect(step('controle').answer).toEqual(differs.map(String));
    expect(FACTS.check.refute).toEqual(differs);
    expect(step('controle').after).toContain('$-35$ contre $-31$');
    expect(coeffs(product)).toEqual([1, -4, -32]);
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
      const at0 = steps.indexOf(n);
      const before = stringsIn(steps.slice(0, at0).map(({ figure, ...rest }) => rest))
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

  it('asks products of its own: none of the exercise bank, the yard, the revision page or the knowledge sheets', () => {
    const norm = (s) =>
      s
        .replace(/\\\\/g, '\\')
        .replace(/\\,|\s|\$|\{|\}/g, '')
        .replace(/[−–]/g, '-');
    const bank = readBank('double-distributivite')
      .sheets.map((x) => norm(x.text))
      .join('\n');
    const own = ['../world/yard.js', '../world/rounds.js', '../revision.js', '../world/knowledge.js']
      .map((f) => norm(readFileSync(new URL(f, import.meta.url), 'utf8')))
      .join('\n');
    const { garden, slip, exit } = MEMO_FACTS;
    // not the opening situation (`OPENING`): it quotes the yard on purpose
    const asked = [...FACTS.asked, prod(garden), prod(slip.product), prod(exit.plain), prod(exit.signs)];
    asked.push(prod(exit.check.product));
    // a product in either order
    const both = asked.flatMap((t) => [t, t.replace(/^\((.*)\)\((.*)\)$/, '($2)($1)')]);
    const met = both.flatMap((t) => {
      const re = new RegExp(norm(t).replace(/[+\-()^]/g, (m) => `\\${m}`));
      return [re.test(bank) ? `${t} in the bank` : null, re.test(own) ? `${t} in the lesson` : null];
    });
    expect(met.filter(Boolean)).toEqual([]);
    // the check is not blind: it finds what the bank writes
    expect(new RegExp(norm('(x + 4)(x + 7)').replace(/[+\-()]/g, (m) => `\\${m}`)).test(bank)).toBe(true);
  });
});

describe('Développer un produit de deux sommes — the tablets of the student’s yard', () => {
  it('every tablet the board names exists in the yard, with what the board draws (title, lines, math, notes) and its recalled words', () => {
    const rules = lesson.rules;
    for (const id of KEYS) {
      expect(rules[id].title, id).toBeTruthy();
      expect(rules[id].lines.length, id).toBeGreaterThan(0);
      expect(Array.isArray(rules[id].math), id).toBe(true);
      expect(Array.isArray(rules[id].notes), id).toBe(true);
      expect(denseTablet(rules[id]), id).toBe(false);
    }
    expect(names.every((s) => s.recall?.length)).toBe(true);
    for (const n of names) {
      const t = rules[n.tablet];
      const text = [...t.lines, ...(t.list ?? [])].join(' ');
      for (const w of n.recall) expect(text, `${n.tablet}: « ${w} » in its lines`).toContain(w);
    }
  });
});

describe('Développer un produit de deux sommes — the written memo', () => {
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
    expect(MEMO.openings.filter((o) => o.board).map((o) => o.id)).toEqual(['commander']);
    const [first] = MEMO.openings;
    const sit = step('situation');
    expect(first.title).toBe(sit.title);
    expect(first.ask).toBe(sit.question);
    for (const f of OPENING) expect(first.story).toContain(`$${lin(f)}$`);
    // the outline only: what the terrace needs is not drawn
    expect(first.figure).toEqual(sit.figure);
    expect(first.figure.polygons).toHaveLength(1);
    expect(first.expect).toContain(`$${quad(FACTS.opening.out)}$`);
    expect(FACTS.opening.out).toEqual(coeffs(OPENING));
    expect(MEMO.openings[1].figure).toEqual(step('terrasse').figureAfter);
    for (const o of MEMO.openings) {
      expect(validateGeoFigure(o.figure), o.id).toEqual([]);
      expect(openingFacts(o).a, o.id).toBe(null);
      for (const k of ['title', 'story', 'ask', 'why', 'expect']) expect(o[k], `${o.id}.${k}`).toBeTruthy();
    }
    const { garden, heart: h, slip } = MEMO_FACTS;
    expect(coeffs(garden)).toEqual([1, 8, 7]);
    expect(MEMO.openings[2].why).toContain('= x^{2} + 8x + 7$');
    expect((h.a + h.b) * (h.c + h.d)).toBe(322);
    expect(MEMO.openings[3].why).toContain('= 322$');
    expect(h.a * h.c + h.b * h.d).toBe(212);
    // the heart figure: four pieces, drawn to scale
    expect(MEMO.openings[3].figure.polygons).toHaveLength(4);
    expect(atLin(slip.product[0], 1) * atLin(slip.product[1], 1)).toBe(27);
    expect(atQuad(slip.claimed, 1)).toBe(17);
    expect(atLin(slip.product[0], 0) * atLin(slip.product[1], 0)).toBe(atQuad(slip.claimed, 0));
  });

  it('anticipates answers (right and wrong) with a question to check and one to push forward', () => {
    expect(MEMO.anticipated.filter((a) => a.kind === 'miss').length).toBeGreaterThanOrEqual(3);
    expect(MEMO.anticipated.some((a) => a.kind === 'right')).toBe(true);
    for (const a of MEMO.anticipated) {
      expect(a.assess, a.says).toBeTruthy();
      expect(a.advance, a.says).toBeTruthy();
      expect(a.assess).not.toBe(a.advance);
    }
    // the misses are not the expansions
    expect(expands(BOARD.terrace, [1, 0, 12])).toBe(false);
    expect(expands(BOARD.both, [1, -9, -14])).toBe(false);
    expect(expands(BOARD.minus, [1, 11, -30])).toBe(false);
    expect(expands(BOARD.check.product, BOARD.check.claimed)).toBe(false);
  });

  it('writes only true equalities: the criteria, the exit ticket, the extension', () => {
    for (const c of [...MEMO.criteria, ...MEMO.exit].map((x) => x.check)) {
      if (c.out) expect(expands(c.product, c.out)).toBe(true);
      if (c.claimed) {
        const [u, v] = c.product;
        expect(atLin(u, c.at) * atLin(v, c.at)).not.toBe(atQuad(c.claimed, c.at));
      }
    }
    expect(MEMO.exit[0].a).toContain('$x^{2} + 13x + 40$');
    expect(MEMO.exit[1].a).toContain('= x^{2} + 4x - 45$');
    expect(MEMO.exit[2].a).toContain('$-18$ d’un côté, $18$');
    const { triple, pq, equalAt } = MEMO.extendCheck;
    expect(XS.every((x) => (x + 1) * (x + 2) * (x + 3) === triple.reduce((s, k) => s * x + k, 0))).toBe(true);
    expect(XS.every((x) => (x + pq[0]) * (x + pq[1]) === x * x + 10 * x + 21)).toBe(true);
    expect((equalAt + 4) * (equalAt + 1)).toBeCloseTo(equalAt * equalAt + 2, 12);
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
