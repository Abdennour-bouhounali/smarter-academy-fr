import { describe, expect, it } from 'vitest';
import * as L from './learning';

const KEYS = ['lineaire', 'droite', 'coefficient', 'modeliser'];
const FAMS = ['additive', 'inverse'];
const fresh = () => L.learningOf(null, KEYS, FAMS);

describe('kit2d (born in Ligne Express) — what he knows', () => {
  it('a save is made whole, and what is not known is dropped', () => {
    const s = L.learningOf(
      {
        skills: { lineaire: { seen: true, forms: ['predict', 'dance'], solid: false }, ghost: { seen: true } },
        families: { additive: { met: 3, since: 9, repaired: 1 }, ghost: { met: 2 } },
        opening: 'maybe',
        closing: 'yes',
        done: 20000,
        outings: [20001, 'x'],
      },
      KEYS,
      FAMS,
    );
    expect(Object.keys(s.skills)).toEqual(KEYS);
    expect(s.skills.lineaire.forms).toEqual(['predict']);
    expect(s.families).toEqual({
      additive: { met: 3, since: 3, repaired: 1 },
      inverse: { met: 0, since: 0, repaired: 0 },
    });
    expect([s.opening, s.closing, s.done, s.outings]).toEqual([null, 'yes', 20000, [20001]]);
  });

  it('a level only climbs: découvert, réussi with two forms, solide by an outing', () => {
    let s = fresh();
    expect(L.levelOf(s, 'lineaire')).toBe(0);
    s = L.seen(s, 'lineaire');
    expect(L.levelOf(s, 'lineaire')).toBe(1);
    s = L.succeeded(s, 'lineaire', 'predict');
    s = L.succeeded(s, 'lineaire', 'predict'); // the same form twice is one form
    expect(L.levelOf(s, 'lineaire')).toBe(1);
    s = L.succeeded(s, 'lineaire', 'explain');
    expect(L.levelOf(s, 'lineaire')).toBe(2);
    expect(L.levelOf(L.succeeded(s, 'lineaire', 'dance'), 'lineaire')).toBe(2);
    s = L.outingDone(L.finished(s, 100), 101, ['lineaire']);
    expect(L.levelOf(s, 'lineaire')).toBe(3);
    // a skill missed in an outing keeps what it had
    expect(L.levelOf(s, 'droite')).toBe(0);
  });

  it('the second mistake of a family opens a repair, and the count starts again after it', () => {
    let s = fresh();
    let r = L.missed(s, 'additive');
    expect(r.repair).toBe(false);
    r = L.missed(r.L, 'inverse');
    expect(r.repair).toBe(false); // another family
    r = L.missed(r.L, 'additive');
    expect(r.repair).toBe(true);
    s = L.repaired(r.L, 'additive');
    expect(s.families.additive).toEqual({ met: 2, since: 0, repaired: 1 });
    expect(L.missed(s, 'additive').repair).toBe(false);
    expect(L.missed(s, 'unknown')).toEqual({ L: s, repair: false });
    expect(L.familiesMet(s).map((f) => f.id)).toEqual(['additive', 'inverse']);
  });

  it('the stars come from the skills, never fewer than one', () => {
    let s = fresh();
    expect(L.starsOf(s, KEYS)).toBe(1);
    ['lineaire', 'droite'].forEach((k) => {
      s = L.succeeded(L.succeeded(s, k, 'predict'), k, 'write');
    });
    expect(L.starsOf(s, KEYS)).toBe(2);
    ['coefficient', 'modeliser'].forEach((k) => {
      s = L.succeeded(L.succeeded(s, k, 'choose'), k, 'reverse');
    });
    expect(L.starsOf(s, KEYS)).toBe(3);
  });

  it('the outings wait for their day, one after the other', () => {
    let s = fresh();
    expect(L.outingDue(s, 500)).toBe(-1); // the evening is not finished
    s = L.finished(s, 100);
    expect(L.finished(s, 140).done).toBe(100); // kept the first time only
    expect(L.outingDue(s, 100)).toBe(-1);
    expect(L.outingDue(s, 101)).toBe(0);
    expect(L.nextOutingDay(s)).toBe(101);
    s = L.outingDone(s, 101, []);
    expect(L.outingDue(s, 102)).toBe(-1);
    expect(L.outingDue(s, 103)).toBe(1);
    // a day missed costs nothing: the outing simply waits
    expect(L.outingDue(s, 150)).toBe(1);
    s = L.outingDone(L.outingDone(L.outingDone(s, 150, []), 151, []), 152, []);
    expect(L.outingDue(s, 999)).toBe(-1);
    expect(L.nextOutingDay(s)).toBe(null);
  });

  it('one advice: the weakest skill first, then the next outing, then the training', () => {
    let s = L.finished(fresh(), 100);
    expect(L.adviceOf(s, KEYS)).toEqual({ kind: 'redo', key: 'lineaire' });
    KEYS.forEach((k) => {
      s = L.succeeded(L.succeeded(s, k, 'predict'), k, 'write');
    });
    expect(L.adviceOf(s, KEYS)).toEqual({ kind: 'outing', day: 101 });
    [101, 103, 107, 121].forEach((d) => {
      s = L.outingDone(s, d, KEYS);
    });
    expect(L.adviceOf(s, KEYS)).toEqual({ kind: 'train' });
  });

  it('a day number follows the local calendar', () => {
    const a = L.dayOf(new Date(2026, 11, 7, 23, 30));
    const b = L.dayOf(new Date(2026, 11, 8, 0, 30));
    expect(b - a).toBe(1);
  });

  it('the opening answer is kept the first time only; the closing one is his answer of the end', () => {
    let s = L.opened(fresh(), 'unsure');
    s = L.opened(s, 'yes');
    expect(s.opening).toBe('unsure');
    expect(s.closing).toBe(null);
    s = L.closed(s, 'yes');
    expect([s.opening, s.closing]).toEqual(['unsure', 'yes']);
    // both survive a save
    expect(L.learningOf(JSON.parse(JSON.stringify(s)), KEYS, FAMS)).toMatchObject({
      opening: 'unsure',
      closing: 'yes',
    });
  });

  it('a level is drawn as three bars, and each outing has its name', () => {
    [0, 1, 2, 3].forEach((level) => {
      const html = L.barsOf(level);
      expect(html.match(/class="is-on"/g)?.length ?? 0).toBe(level);
      expect(html).toContain(L.LEVELS[level]);
    });
    expect(L.OUTING_NAMES).toHaveLength(L.OUTING_DAYS.length);
  });

  it('an outing makes solid only the skills he got right, and the next one waits for its day', () => {
    let s = L.finished(fresh(), 100);
    expect(L.outingDue(s, 100)).toBe(-1);
    expect(L.outingDue(s, 101)).toBe(0);
    s = L.outingDone(s, 101, ['droite']);
    expect(KEYS.map((k) => L.levelOf(s, k))).toEqual([0, 3, 0, 0]);
    // a missed day costs nothing: the second outing counts from the evening, and waits
    expect(L.outingDue(s, 102)).toBe(-1);
    expect(L.outingDue(s, 130)).toBe(1);
    expect(L.nextOutingDay(s)).toBe(103);
  });
});
