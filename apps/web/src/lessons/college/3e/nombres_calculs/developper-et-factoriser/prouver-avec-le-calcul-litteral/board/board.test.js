import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { SCRIPT, BOARD, KEYS, FACTS, OPENING } from './script';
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
  denseTablet,
} from '../../../../../../../features/classSession/lessonScripts';
import { INES, MALIK, STORY_SIDES } from '../world/yard';
import { boardFigure } from '../../../../../../../features/classSession/boardFigure';
import { validateGeoFigure } from '../../../../../../common/components/geoFigure';
import {
  typographyErrors,
  agreementErrors,
  stringsIn,
  readText,
} from '../../../../../../common/gameworld/kit/authoring/test/suites';
import { readBank } from '../../../../../../common/gameworld/kit/authoring/test/bank';

/** « La leçon au tableau » of lesson 4 of « Développer et factoriser »: every number the board says is computed here. */
const KINDS = ['situation', 'ask', 'name', 'trace'];
const steps = SCRIPT.steps;
const asks = steps.filter((s) => s.kind === 'ask');
const names = steps.filter((s) => s.kind === 'name');
const step = (id) => steps.find((s) => s.id === id);
const card = (s) => Number(String(s).replace('−', '-'));
/** Computed APART: each recipe is run step by step at many values, never through the script's formulas. */
const XS = [-7, -3, -1, 0, 1, 2, 5, 11, 100];
const counted = (fig, tone) => fig.polygons.filter((p) => p.tone === tone).length;

/** The words of each key's NAME: none may stand on the board before its naming station. */
const FORBIDDEN = {
  machine: ['tout le résultat', 'clé'],
  preuve: ['toujours égaux', 'ne prouvent pas'],
  'contre-exemple': ['contre-exemple', 'réfut'],
  entiers: ['3(n + 1)', 'clé des entiers'],
};

describe('Prouver avec des lettres — the script of the lesson on the board', () => {
  it('uses only the kinds of step the board draws, with unique ids, chapters, short cues and ONE copybook page', () => {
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
    // ONE page since the opening situation took the 14th step: the four tablets fit it (none dense, 640 characters at
    // most in all, a formula counted as four — the measure of `denseTablet`)
    expect(steps.filter((s) => s.kind === 'trace')).toHaveLength(1);
    expect(railGroups(SCRIPT)).toHaveLength(KEYS.length + 1);
    const words = (t) =>
      [...t.lines, ...(t.list ?? []), ...(t.notes ?? [])].join('').replace(/\$[^$]*\$/g, '····').length +
      4 * (t.math?.length ?? 0);
    for (const id of KEYS) expect(denseTablet(lesson.rules[id]), id).toBe(false);
    expect(KEYS.reduce((n, id) => n + words(lesson.rules[id]), 0)).toBeLessThan(640);
  });

  it('opens on the yard’s own situation: Inès’s and Malik’s recipes, the sides 2 and 5 — a plain card, never a bridge', () => {
    const s = steps[0];
    expect(s.kind).toBe('situation');
    expect(steps.filter((x) => x.kind === 'situation')).toHaveLength(1);
    expect(s.bridge).toBeUndefined();
    expect(situationProof(s, boardAskOf(lesson, 'talent-show'))).toBe('none');
    // the yard's numbers, read from the yard itself: its sides, and what each recipe gives for them
    expect(OPENING.sides).toEqual(STORY_SIDES);
    expect(FACTS.opening.runs).toEqual(STORY_SIDES.map((v) => [INES.chain(v).at(-1), MALIK.chain(v).at(-1)]));
    expect(FACTS.opening.runs).toEqual([
      [12, 12],
      [45, 45],
    ]);
    expect(INES.steps).toEqual(['choisir un nombre', `ajouter ${OPENING.a.add}`, '× le nombre de départ']);
    expect(MALIK.steps).toEqual([
      'choisir un nombre',
      `ajouter ${OPENING.b.add}`,
      'élever au carré',
      `soustraire ${OPENING.b.take}`,
    ]);
    expect(s.facts).toHaveLength(2);
    expect(s.facts[1]).toBe('côté $5$ : A et B donnent $45$');
    expect(FACTS.opening.runs.every(([u, v]) => u === v)).toBe(true);
    // what the class finds, computed apart: both recipes are x² + 4x for every x tried
    const xs = [-3, -1, 0, 1, 2, 5, 10];
    expect(xs.every((x) => INES.chain(x).at(-1) === x * x + 4 * x && MALIK.chain(x).at(-1) === x * x + 4 * x)).toBe(
      true,
    );
    expect(FACTS.opening.a).toEqual([1, 4, 0]);
    expect(FACTS.opening.b).toEqual([1, 4, 0]);
    expect(s.after).toContain('$x(x + 4) = x^{2} + 4x$');
    expect(s.after).toContain('$(x + 2)^{2} - 4 = x^{2} + 4x + 4 - 4 = x^{2} + 4x$');
  });

  it('every ask CARRIES its figure: no plank bridge under its cards, a card agrees when it is an answer', () => {
    for (const s of asks) {
      expect(validateGeoFigure(s.figure), s.id).toEqual([]);
      expect(boardFigure(s.figure)?.kind, s.id).toBe('plane');
      expect(askProof(s, lesson.boardAsk), s.id).toBe('none');
      expect(s.options.length, s.id).toBeLessThanOrEqual(6);
      expect(new Set(s.options).size, s.id).toBe(s.options.length);
      expect(s.answer.length, s.id).toBeGreaterThan(0);
      expect(
        s.answer.every((a) => s.options.includes(a)),
        s.id,
      ).toBe(true);
      for (const o of s.options) expect(askHeld(s, o, 'none'), `${s.id}: ${o}`).toBe(s.answer.includes(o));
      expect(askRight(s, s.answer)).toBe(true);
      expect(s.after, s.id).toBeTruthy();
      expect(s.question, s.id).not.toContain('$');
      for (const t of [...s.options, ...stringsIn(askWords(s))]) expect(t, s.id).not.toMatch(/\$|\\/);
      expect(stringsIn(askWords(s)).join(' ')).not.toMatch(/planche|tient|effondre/i);
      expect([...s.figure.hidden].sort(), s.id).toEqual(Object.keys(s.figure.points).sort());
    }
  });

  it('key 1 — the recipes run with a number: each step on the whole result', () => {
    const R = BOARD.recipe;
    let v = R.try;
    v += R.add;
    v *= R.times;
    v -= R.take;
    expect(v).toBe(13);
    expect(step('recette').answer).toEqual(['13']);
    expect(step('recette').options).toContain(String(R.try * R.times + R.add - R.take));
    expect(step('recette').after).toContain('= 13$');
    expect(step('recette').after).toContain('3(x + 4) - 5 = 3x + 7$');
    for (const x of XS) expect((x + R.add) * R.times - R.take).toBe(3 * x + 7);
    // the figure: 3 strips and 12 small slabs to lay, 5 to take away
    const f = step('recette').figure;
    expect(counted(f, 'indigo')).toBe(R.times * (1 + R.add));
    expect(counted(f, 'rose')).toBe(R.take);
    const Q = BOARD.square;
    let w = Q.try;
    w -= Q.take;
    w *= w;
    expect(w).toBe(16);
    expect(card(step('recette-carre').answer[0])).toBe(16);
    expect(step('recette-carre').options.map(card)).toEqual(expect.arrayContaining([16, -2, -8]));
    expect(step('recette-carre').after).toContain('(-4)^{2} = 16$');
  });

  it('key 2 — Léna and Hugo agree for every number; recipe A is recipe B', () => {
    const T = BOARD.twins;
    const lena = (x) => x * (x + T.add);
    const hugo = (x) => (x + T.half) ** 2 - T.half ** 2;
    for (const x of XS) expect(lena(x)).toBe(hugo(x));
    for (const x of XS) expect(hugo(x)).toBe(x * x + 8 * x);
    expect(FACTS.twins.tried).toEqual([
      [9, 9],
      [48, 48],
    ]);
    expect(step('deux-recettes').text).toContain('Avec 1\u00a0: 9 et 9');
    expect(step('deux-recettes').text).toContain('Avec 4\u00a0: 48 et 48');
    expect(step('deux-recettes').answer).toEqual(['0']);
    expect(step('deux-recettes').after).toContain('= x^{2} + 8x + 16 - 16 = x^{2} + 8x$');
    const P = BOARD.pair;
    for (const x of XS) expect(P.times * (x + P.add) - P.twice * x).toBe(x + P.plus);
    expect(step('deux-recettes-bis').answer).toEqual(['1']);
    const f = step('deux-recettes-bis').figure;
    expect(counted(f, 'rose')).toBe(P.twice);
    expect(counted(f, 'indigo')).toBe(P.times * (1 + P.add));
  });

  it('key 3 — the numbers that make each sentence fall, found by trying', () => {
    const C = BOARD.claim;
    const fallC = C.tries.filter((x) => x * x + C.square !== C.times * x);
    expect(fallC).toEqual([1, 6]);
    expect(C.tries.filter((x) => !fallC.includes(x))).toEqual(C.agree);
    expect(step('affirmation').answer).toEqual(['1', '6']);
    expect(step('affirmation').text).toContain('= 24$ et $8 \\times 3 = 24$');
    expect(step('affirmation').after).toContain('$1 + 15 = 16$ et $8 \\times 1 = 8$');
    const M = BOARD.more;
    const fallM = M.tries.filter((x) => 3 * x <= x + 2);
    expect(fallM).toEqual([0, 1]);
    expect(step('affirmation-bis').answer).toEqual(['0', '1']);
  });

  it('key 4 — the sums of the rows divide by what is kept, for every start', () => {
    const F = BOARD.five;
    const starts = [0, 1, 2, 3, 7, 12, 25];
    const five = (n) => [0, 1, 2, 3, 4].reduce((s, i) => s + n + i, 0);
    const keepF = F.offer.filter((d) => starts.every((n) => five(n) % d === 0));
    expect(keepF.map(String)).toEqual(step('cinq-entiers').answer);
    expect(keepF).toEqual([5]);
    expect(five(7)).toBe(45);
    for (const n of starts) expect(five(n)).toBe(5 * (n + 2));
    const two = (n) => 2 * n + 1 + (2 * n + 3);
    const keepO = BOARD.odd.offer.filter((d) => starts.every((n) => two(n) % d === 0));
    expect(keepO.map(String)).toEqual(step('impairs').answer);
    expect(two(4)).toBe(20);
    expect(two(1)).toBe(8);
    expect(step('cinq-entiers').figure.polygons).toHaveLength(F.count + (0 + 1 + 2 + 3 + 4));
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
      expect(t, t).not.toMatch(/\bfau(x|sses?)\b/i);
    }
  });

  it('asks expressions of its own: none of the exercise bank, the yard, the revision page or the knowledge sheets', () => {
    const norm = (s) =>
      s
        .replace(/\\\\/g, '\\')
        .replace(/\\,|\s|\$|\{|\}/g, '')
        .replace(/[−–]/g, '-')
        .replace(/²/g, '^2');
    const bank = readBank('prouver-avec-le-calcul-litteral')
      .sheets.map((x) => norm(x.text))
      .join('\n');
    const own = [
      '../world/yard.js',
      '../world/machine.js',
      '../world/twins.js',
      '../world/claim.js',
      '../world/integers.js',
      '../revision.js',
      '../world/knowledge.js',
    ]
      .map((f) => norm(readFileSync(new URL(f, import.meta.url), 'utf8')))
      .join('\n');
    const { exit: X } = MEMO_FACTS;
    // not the opening situation (`OPENING`): it quotes the yard on purpose
    const asked = [...FACTS.asked, `${X.times}(x + ${X.add})`, `${X.claim.times}x \\geq x + ${X.claim.plus}`];
    const met = asked.flatMap((t) => {
      const re = new RegExp(`(?<![0-9])${norm(t).replace(/[+\-()^\\]/g, (m) => `\\${m}`)}(?![0-9])`);
      return [re.test(bank) ? `${t} in the bank` : null, re.test(own) ? `${t} in the lesson` : null];
    });
    expect(met.filter(Boolean)).toEqual([]);
    expect(bank.length).toBeGreaterThan(0);
  });
});

describe('Prouver avec des lettres — the tablets of the student’s yard', () => {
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

describe('Prouver avec des lettres — the written memo', () => {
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
    expect(MEMO.openings.filter((o) => o.board).map((o) => o.id)).toEqual(['deux-recettes']);
    const [first] = MEMO.openings;
    const sit = step('situation');
    expect(first.title).toBe(sit.title);
    expect(first.ask).toBe(sit.question);
    expect(first.story).toBe(sit.text);
    for (const w of [`ajouter ${OPENING.a.add}`, `ajouter ${OPENING.b.add}`, `soustraire ${OPENING.b.take}`])
      expect(first.story).toContain(w);
    expect(first.why).toContain('$x(x + 4) = x^{2} + 4x$');
    expect(first.why).toContain('$(x + 2)^{2} - 4 = x^{2} + 4x$');
    expect(first.expect).toContain('12 et 45');
    // its figure: the two recipes in blocks — A in 2 blocks, B in 4 with its corner taken away; no result written
    expect(first.figure.polygons).toHaveLength(6);
    expect(first.figure.polygons.filter((p) => p.tone === 'rose')).toHaveLength(1);
    expect(first.figure.segments.map((g) => g.label).filter(Boolean)).not.toContain('12');
    expect(MEMO.openings[1].figure).toEqual(step('recette').figure);
    for (const o of MEMO.openings) {
      expect(validateGeoFigure(o.figure), o.id).toEqual([]);
      expect(openingFacts(o).a, o.id).toBe(null);
      for (const k of ['title', 'story', 'ask', 'why', 'expect']) expect(o[k], `${o.id}.${k}`).toBeTruthy();
    }
    const { magic: M, four, prime } = MEMO_FACTS;
    for (const x of XS) expect(((x + M.add) * M.times - M.take) / M.times - x).toBe(3);
    expect(MEMO.openings[2].story).toContain('tu trouves 3');
    const sum4 = (n) => [0, 1, 2, 3].reduce((s, i) => s + n + i, 0);
    expect(four).toBe(4);
    for (const n of [0, 1, 2, 3, 9, 20]) {
      expect(sum4(n) % 2).toBe(0);
      expect(sum4(n) % 4).toBe(2);
    }
    const at = (n) => n * n + n + prime.plus;
    const isPrime = (p) => p > 1 && Array.from({ length: p - 2 }, (_, i) => i + 2).every((d) => p % d !== 0);
    for (const n of [0, 1, 2, 3, 4, 5]) expect(isPrime(at(n)), n).toBe(true);
    expect(at(prime.breaks)).toBe(121);
    expect(isPrime(at(prime.breaks))).toBe(false);
    expect(MEMO.openings[4].why).toContain('= 121 = 11 \\times 11$');
  });

  it('anticipates answers (right and wrong) with a question to check and one to push forward', () => {
    expect(MEMO.anticipated.filter((a) => a.kind === 'miss').length).toBeGreaterThanOrEqual(3);
    expect(MEMO.anticipated.some((a) => a.kind === 'right')).toBe(true);
    for (const a of MEMO.anticipated) {
      expect(a.assess, a.says).toBeTruthy();
      expect(a.advance, a.says).toBeTruthy();
      expect(a.assess).not.toBe(a.advance);
    }
    expect(MEMO.anticipated[2].assess).toContain('trouves-tu 5\u202f?');
  });

  it('writes only true statements: the criteria, the copybook, the exit ticket', () => {
    for (const x of XS) {
      expect(3 * (x + 4) - 5).toBe(3 * x + 7);
      expect(3 * (x + 4) - 2 * x).toBe(x + 12);
      expect(x + (x + 1) + (x + 2)).toBe(3 * (x + 1));
      expect([0, 1, 2, 3, 4].reduce((s, i) => s + x + i, 0)).toBe(5 * (x + 2));
    }
    expect(MEMO.criteria[0].see).toContain('= 3x + 7$');
    expect(MEMO.criteria[1].see).toContain('= x + 12$');
    expect(MEMO.criteria[2].see).toContain('16 \\neq 8$');
    const { exit: X } = MEMO_FACTS;
    expect(X.times * (X.try + X.add)).toBe(20);
    expect(MEMO.exit[0].a).toContain('= 20$');
    expect(X.claim.times * X.claim.breaks >= X.claim.breaks + X.claim.plus).toBe(false);
    expect(MEMO.exit[1].a).toContain('$4 \\times 0 = 0$ et $0 + 9 = 9$');
    for (const n of XS) expect(2 * n + (2 * n + 2) + (2 * n + 4)).toBe(6 * (n + 1));
  });

  it('writes French to the teacher: typography and agreement of every sentence', () => {
    for (const t of stringsIn(MEMO)) {
      expect(typographyErrors(t), t).toEqual([]);
      expect(agreementErrors(t), t).toEqual([]);
      expect(t, t).not.toMatch(/\bfau(x|sses?)\b/i);
    }
    for (const p of MEMO.phases) expect(`${p.teacher} ${p.watch}`, p.moment).not.toMatch(/\b(tu|ton|ta|tes)\b/);
    expect(MEMO.phases.find((p) => p.moment === 'start').teacher).toMatch(/^Vous /);
  });
});
