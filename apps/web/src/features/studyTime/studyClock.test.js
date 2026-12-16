import { describe, expect, it } from 'vitest';
import { AWAY_CAP_MS, IDLE_AFTER_MS, IDLE_CAP_MS, MAX_STEP_MS, MAX_PLACES, createClock, drain, putBack, step, surfaceFor } from './studyClock';

const at = (clock, now, over = {}) => step(clock, { now, visible: true, focused: true, lastInputAt: now, surface: 'lesson', ...over });

describe('surfaceFor', () => {
  it('maps the student space to surfaces and ignores public pages', () => {
    expect(surfaceFor('/courses/moyen/4am/ansab/qasim-adad-tabii/1')).toBe('lesson');
    expect(surfaceFor('/courses/moyen/4am/ansab/units/u1')).toBe('other');
    expect(surfaceFor('/courses')).toBe('other');
    expect(surfaceFor('/espace/pratique/qasim/session/1')).toBe('practice');
    expect(surfaceFor('/espace/defi')).toBe('challenge');
    expect(surfaceFor('/espace/atelier/grapher')).toBe('lab');
    expect(surfaceFor('/espace/jeux/orbit')).toBe('game');
    expect(surfaceFor('/espace')).toBe('other');
    expect(surfaceFor('/books')).toBeNull();
    expect(surfaceFor('/')).toBeNull();
  });
});

describe('studyClock', () => {
  it('counts active time while the page is visible, focused and touched', () => {
    let c = createClock(0);
    c = at(c, 5_000);
    c = at(c, 10_000);
    expect(c.buckets.lesson.active).toBe(10_000);
  });

  it('turns into idle after the input window, and stops counting idle at the cap', () => {
    let c = createClock(0);
    const lastInputAt = 0;
    c = step(c, { now: IDLE_AFTER_MS, visible: true, focused: true, lastInputAt, surface: 'lesson' });
    expect(c.buckets.lesson.active).toBe(IDLE_AFTER_MS);
    let t = IDLE_AFTER_MS;
    for (let i = 0; i < 20; i++) {
      t += 60_000;
      c = step(c, { now: t, visible: true, focused: true, lastInputAt, surface: 'lesson' });
    }
    expect(c.buckets.lesson.idle).toBe(IDLE_CAP_MS);
  });

  it('counts a leave once per departure and caps a long absence', () => {
    let c = at(createClock(0), 1_000);
    let t = 1_000;
    for (let i = 0; i < 60; i++) {
      t += 60_000;
      c = at(c, t, { visible: false });
    }
    expect(c.buckets.lesson.leaves).toBe(1);
    expect(c.buckets.lesson.away).toBe(AWAY_CAP_MS);
    c = at(c, t + 1_000);
    c = at(c, t + 2_000, { focused: false });
    expect(c.buckets.lesson.leaves).toBe(2);
  });

  it('never lets one step cover more than MAX_STEP_MS (sleep, frozen tab)', () => {
    const c = at(createClock(0), 8 * 3600_000);
    expect(c.buckets.lesson.active).toBe(MAX_STEP_MS);
  });

  it('counts nothing outside the learning space', () => {
    const c = at(createClock(0), 5_000, { surface: null });
    expect(c.buckets).toEqual({});
  });

  it('drains whole seconds and keeps the remainder for the next beat', () => {
    let c = at(createClock(0), 2_500);
    const first = drain(c);
    expect(first.segments).toEqual([{ surface: 'lesson', active: 2, idle: 0, away: 0, leaves: 0 }]);
    c = at(first.clock, 3_100);
    expect(drain(c).segments[0].active).toBe(1);
    expect(drain(drain(c).clock).segments).toEqual([]);
  });
});

describe('the place of the active time', () => {
  const in_ = (clock, now, place, over = {}) => at(clock, now, { place, ...over });

  it('gives the time to the place that is left, and counts an arrival once', () => {
    let c = in_(createClock(0), 5_000, 'lesson|x|borne');
    c = in_(c, 8_000, 'lesson|x|borne');
    c = in_(c, 10_000, 'lesson|x|gps');
    c = in_(c, 12_000, 'lesson|x|borne');
    expect(c.places).toEqual({
      'lesson|x|borne': { active: 10_000, visits: 2 },
      'lesson|x|gps': { active: 2_000, visits: 1 },
    });
  });

  it('counts only the active time, never an idle or a hidden page', () => {
    let c = in_(createClock(0), 5_000, 'game|orbit|');
    c = in_(c, 10_000, 'game|orbit|', { visible: false });
    expect(drain(c).places).toEqual([{ key: 'game|orbit|', active: 5, visits: 1 }]);
  });

  it('keeps the remainder of the place he is in, forgets one crossed in a blink', () => {
    let c = in_(createClock(0), 400, 'home||');
    c = in_(c, 2_900, 'catalogue||');
    const first = drain(c);
    expect(first.places).toEqual([{ key: 'catalogue||', active: 2, visits: 1 }]);
    expect(first.clock.places).toEqual({ 'catalogue||': { active: 500, visits: 0 } });
    expect(drain(in_(first.clock, 3_500, 'catalogue||')).places).toEqual([{ key: 'catalogue||', active: 1, visits: 0 }]);
  });

  it('puts a failed beat back, and never sends more places than the server takes', () => {
    let c = createClock(0);
    for (let i = 0; i < MAX_PLACES + 5; i++) c = in_(c, (i + 1) * 2_000, `lesson|l${i}|`);
    const { clock, segments, places } = drain(c);
    expect(places).toHaveLength(MAX_PLACES);
    expect(Object.keys(clock.places)).toHaveLength(5);
    const again = putBack(clock, segments, places);
    expect(Object.keys(again.places)).toHaveLength(MAX_PLACES + 5);
    expect(again.buckets.lesson.active).toBe(c.buckets.lesson.active);
  });
});
