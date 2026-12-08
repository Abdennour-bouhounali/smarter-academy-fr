// The slab yard's rules of state (rules.js, holes.js): the platform's save and its round trip, the answers that count,
// the lesson object, a written answer read as values.
import { describe, it, expect, vi } from 'vitest';
import { toSave, fromSave, keysEverOf, roundEvidence, slabLesson } from './rules';
import { readNumber, holeValues, acceptHoles, answerOf, signedTerm } from './holes';
import { storyFinished } from '../../kit/storyEnd';

const STEPS = [
  { id: 'warm', rounds: [] },
  { id: 'k1', key: { id: 'oppose', name: 'la clé du retour', rule: 'r1\nr2' }, module: 1, rounds: [] },
  { id: 'k2', key: { id: 'parenthese', name: 'la clé de la parenthèse', rule: 'r3' }, module: 2, rounds: [] },
  { id: 'fiche', rounds: [] },
];

describe('the save', () => {
  it('has the platform shape: v, stage, keys, finished, yard', () => {
    const save = toSave({ stars: { warm: 3, k1: 2 }, gems: { k1: 1 } }, STEPS);
    expect(save).toEqual({
      v: 1,
      stage: 2,
      keys: ['oppose'],
      keysEver: ['oppose'],
      finished: false,
      yard: { stars: { warm: 3, k1: 2 }, gems: { k1: 1 }, best: {}, wallet: 0, slips: [] },
    });
    expect(storyFinished(save)).toBe(false);
  });
  it('is finished when every step has a star — what the story end reads (storyEnd.js)', () => {
    const save = toSave({ stars: { warm: 1, k1: 1, k2: 3, fiche: 1 }, gems: {} }, STEPS);
    expect(save.finished).toBe(true);
    expect(save.keys).toEqual(['oppose', 'parenthese']);
    expect(save.stage).toBe(4);
    expect(storyFinished(save)).toBe(true);
  });
  it('keysEver keeps every key ever earned, in the lesson’s order, and only the lesson’s keys', () => {
    const before = { v: 1, keys: ['parenthese'], keysEver: ['parenthese', 'gone'] };
    expect(keysEverOf(before, STEPS)).toEqual(['parenthese']);
    // « Recommencer » empties the stars: the keys of now are none, the keys ever earned stay
    const save = toSave({ stars: {}, gems: {} }, STEPS, keysEverOf(before, STEPS));
    expect(save.keys).toEqual([]);
    expect(save.keysEver).toEqual(['parenthese']);
    expect(toSave({ stars: { k1: 1 }, gems: {} }, STEPS, save.keysEver).keysEver).toEqual(['oppose', 'parenthese']);
    expect(keysEverOf(null, STEPS)).toEqual([]);
  });
  it('round trip: what is written is what is read back (through JSON, with the time saveSync adds)', () => {
    const yard = {
      stars: { warm: 3, k2: 1 },
      gems: { k2: 1 },
      best: { k2: 1250 },
      wallet: 4,
      slips: [{ q: '−(3x + 2)', o: ['−3x − 2', '−3x + 2', '3x − 2'], a: 0 }],
    };
    const stored = JSON.parse(JSON.stringify({ ...toSave(yard, STEPS), at: 123 }));
    expect(fromSave(stored, STEPS)).toEqual(yard);
    expect(toSave(fromSave(stored, STEPS), STEPS)).toEqual(toSave(yard, STEPS));
  });
  it('reads nothing from no save, another version, a broken yard, or a step the lesson no longer has', () => {
    const empty = { stars: {}, gems: {}, best: {}, wallet: 0, slips: [] };
    expect(fromSave(null, STEPS)).toEqual(empty);
    expect(fromSave({ v: 2, yard: { stars: { warm: 3 } } }, STEPS)).toEqual(empty);
    expect(fromSave({ v: 1, stage: 3 }, STEPS)).toEqual(empty);
    expect(fromSave({ v: 1, yard: { stars: { gone: 3, warm: 7, k1: 2 }, gems: { k1: 1, k2: 'x' } } }, STEPS)).toEqual({
      stars: { k1: 2 },
      gems: { k1: 1 },
      best: {},
      wallet: 0,
      slips: [],
    });
    // the diamonds he holds are a whole number ≥ 0; a slip is a question with its options and its right one
    const odd = fromSave(
      { v: 1, yard: { stars: {}, gems: {}, wallet: -3, slips: [{ q: 'x' }, 7, { q: 'a', o: ['1'], a: 0 }] } },
      STEPS,
    );
    expect(odd.wallet).toBe(0);
    expect(odd.slips).toEqual([{ q: 'a', o: ['1'], a: 0 }]);
    // the arcade's best score: a whole number of points, for a step the lesson has
    expect(
      fromSave({ v: 1, yard: { stars: {}, gems: {}, best: { k1: 840, k2: -3, warm: 2.5, gone: 90 } } }, STEPS).best,
    ).toEqual({ k1: 840 });
  });
});

describe('the answers that count', () => {
  const claim = { kind: 'poly', terms: [{ k: -1, f: [[1, 2]] }], out: [0, -1, -2] };
  const spec = { evidence: vi.fn(() => ({ key: 'oppose', claim })) };
  const base = { spec, values: [-1, '−', 2], ok: true, firstTry: true };
  it('a first try with no help is sent, right or wrong', () => {
    expect(roundEvidence(base)).toEqual({ key: 'oppose', claim });
    const wrong = { key: 'oppose', claim: { ...claim, out: [0, -1, 2] } };
    expect(roundEvidence({ ...base, ok: false, spec: { evidence: () => wrong } })).toEqual(wrong);
  });
  it('never a second try, never after help', () => {
    expect(roundEvidence({ ...base, firstTry: false })).toBe(null);
    expect(roundEvidence({ ...base, helped: true })).toBe(null);
  });
  it('never what the « Démo » solver typed, never in a teacher’s preview', () => {
    expect(roundEvidence({ ...base, solved: true })).toBe(null);
    expect(roundEvidence({ ...base, preview: true })).toBe(null);
  });
  it('a round that declares no evidence sends nothing', () => {
    expect(roundEvidence({ ...base, spec: {} })).toBe(null);
  });
  it('a WRONG answer whose claim would verify true is not sent (the kit’s guard)', () => {
    expect(roundEvidence({ ...base, ok: false })).toBe(null);
  });
});

describe('the lesson object', () => {
  const lesson = slabLesson({ yard: { title: 'T', tagline: 'S', steps: STEPS }, evidence: { e: 1 } });
  it('gives keys, rules, keysFromModules, evidence and text', () => {
    expect(lesson.keys).toEqual(['oppose', 'parenthese']);
    expect(lesson.rules.oppose).toEqual({ icon: '🗝', title: 'la clé du retour', lines: ['r1', 'r2'] });
    expect(lesson.keysFromModules(['2'])).toEqual(['parenthese']);
    expect(lesson.keysFromModules([])).toEqual([]);
    expect(lesson.evidence).toEqual({ e: 1 });
    expect(lesson.text).toEqual({ title: 'T', subtitle: 'S' });
  });
});

describe('a written answer as values', () => {
  const T = ['7x − (3x + 5) = ', { a: 4 }, 'x ', { a: '−', o: ['+', '−'] }, ' ', { a: 5 }];
  it('reads numbers in French writing', () => {
    expect(readNumber('−5')).toBe(-5);
    expect(readNumber(' 2,5 ')).toBe(2.5);
    expect(readNumber('')).toBe(null);
    expect(readNumber('abc')).toBe(null);
  });
  it('accepts exactly the answer of every hole', () => {
    expect(acceptHoles(T, holeValues(T, ['4', '−', '5']))).toBe(true);
    expect(acceptHoles(T, holeValues(T, ['4', '+', '5']))).toBe(false);
    expect(acceptHoles(T, holeValues(T, ['4', '+', '-5']))).toBe(false);
    expect(acceptHoles(T, holeValues(T, ['', '−', '5']))).toBe(false);
    expect(acceptHoles(T, answerOf(T))).toBe(true);
  });
  it('a number after a chosen sign is signed only in its shape', () => {
    expect(signedTerm('−', 5)).toBe(-5);
    expect(signedTerm('+', 5)).toBe(5);
    expect(signedTerm('+', -5)).toBe(null);
    expect(signedTerm('', 5)).toBe(null);
    expect(signedTerm('−', 2.5)).toBe(null);
    expect(signedTerm('−', null)).toBe(null);
  });
});
