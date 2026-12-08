// The story of « La tour panoramique »: playable by kit2d, its numbers re-computed, its windows in order, its voice clean.
import { describe, expect, it } from 'vitest';
import { holesOf } from '../../../../../../common/gameworld/kit2d/copy';
import { storyErrors } from '../../../../../../common/gameworld/kit2d/world2d';
import { fairPair, fromReadings } from '../../../../../../common/gameworld/panoramicTower/places/monte';
import { FRAMES, lastSecond } from '../../../../../../common/gameworld/panoramicTower/tower';
import { HOOK, LIFT, READINGS, STORY } from './story';
import { spoken } from './voice';

const place = (id) => STORY.places.find((p) => p.id === id);

describe('the story', () => {
  it('holds everything a kit2d world needs', () => {
    expect(storyErrors(STORY)).toEqual([]);
  });
  it('three places — the signs are a beat of the façade, not a place', () => {
    expect(STORY.places.map((p) => p.id)).toEqual(['verre', 'facade', 'monte']);
    expect(STORY.places.map((p) => p.module)).toEqual([1, [2, 3], 4]);
    expect(Object.keys(STORY.windows)).toEqual(['affine', 'droite', 'signes', 'calcul']);
  });
  it('the opening problem: (2 ; 1) and (6 ; 9) give 2x − 3, level 21 at 12 s < 13 s — the video is enough', () => {
    const { a, b } = fromReadings(HOOK);
    expect([a, b]).toEqual([2, -3]);
    expect((HOOK.top - b) / a).toBe(12);
    expect(12 < HOOK.video).toBe(true);
    expect(STORY.hook.right).toBe('yes');
    expect(holesOf(STORY.hook.problem)).toEqual(['2', '−3', 'sous le sol', '12', 'suffit']);
    // by instinct: 9 ÷ 6 levels a second would need 14 s — the linear habit says « no »
    expect(HOOK.top / (HOOK.y2 / HOOK.x2)).toBe(14);
  });
  it('a check-up or last-round question never lists its right answer among the wrong ones', () => {
    for (const q of [...STORY.check.questions, ...STORY.rush.questions]) {
      expect(q.wrong.map(([t]) => t)).not.toContain(q.right);
      expect(q.wrong).toHaveLength(2);
    }
    expect(STORY.check.questions).toHaveLength(8);
  });
  it('every choice list has exactly one right answer, and each wrong one says what is wrong with IT', () => {
    const lists = [];
    const walk = (v) => {
      if (Array.isArray(v)) {
        if (v.length && v.every((o) => o && typeof o === 'object' && 'text' in o && ('right' in o || 'why' in o)))
          lists.push(v);
        else v.forEach(walk);
      } else if (v && typeof v === 'object') Object.values(v).forEach(walk);
    };
    walk(STORY.places);
    walk(STORY.rush.sort);
    expect(lists.length).toBeGreaterThanOrEqual(12);
    for (const l of lists) {
      expect(l.filter((o) => o.right)).toHaveLength(1);
      for (const o of l.filter((x) => !x.right)) expect(o.why, o.text).toBeTruthy();
      for (const o of l) if (o.family) expect(STORY.families[o.family], o.family).toBeTruthy();
    }
  });
  it('the glass lift: 2x + 3 — its stops, its predictions, its reverse and the old lift stay on the shaft', () => {
    const S = place('verre').set;
    const h = (x) => LIFT.a * x + LIFT.b;
    expect([h(1), h(3), h(4), h(5), h(6)]).toEqual([5, 9, 11, 13, 15]);
    for (const x of [...S.stops, ...S.predict, S.maxT]) expect(h(x)).toBeLessThanOrEqual(FRAMES.verre.yMax);
    expect((S.reverse - LIFT.b) / LIFT.a).toBe(2);
    expect(S.old).toEqual([0, 1, 2, 3].map((x) => 1 + x * x)); // not affine: its steps are 1, 3, 5
    expect(holesOf(S.copy)).toEqual(['15', '200', String(15 * 8 + 200)]);
  });
  it('the façade: every trip and every sign case stays inside the frame for 3 s at least; the four sign cases are there', () => {
    const S = place('facade').set;
    const F = FRAMES.facade;
    for (const [a, b] of [...S.trips, ...S.signs, S.trap, S.clara.trip]) {
      expect(b).toBeGreaterThanOrEqual(F.yMin);
      expect(b).toBeLessThanOrEqual(F.yMax);
      expect(lastSecond(F, a, b, 10), `${a}x + ${b}`).toBeGreaterThanOrEqual(3);
    }
    expect(new Set(S.signs.map(([a, b]) => `${a > 0}${b > 0}`)).size).toBe(4);
    // the trap starts ABOVE the ground and ends under it
    expect(S.trap[1]).toBeGreaterThan(0);
    expect(S.trap[0] * 6 + S.trap[1]).toBe(F.yMin);
    // Clara: her first light at the tower's foot, her second ON the trip
    const [ca, cb] = S.clara.trip;
    expect(S.clara.lights[0]).toEqual([0, 0]);
    expect(ca * S.clara.lights[1][0] + cb).toBe(S.clara.lights[1][1]);
    expect(holesOf(S.copy)).toEqual(['3', '11', 'suffisent', 'négatif', 'descend', '18']);
  });
  it('the service lift: each pair of readings gives whole a and b, and NO wrong hooking gives the right quotient', () => {
    expect(fromReadings(READINGS.main)).toEqual({ a: 2, b: 1 });
    expect(fromReadings(READINGS.down)).toEqual({ a: -2, b: 14 });
    expect(fromReadings(READINGS.clara)).toEqual({ a: 2, b: 1 });
    for (const p of [READINGS.main, READINGS.down]) expect(fairPair(p)).toBe(true);
    expect(fairPair({ x1: 3, y1: 7, x2: 6, y2: 13 })).toBe(false); // (13 − 7) ÷ (3 − 0) is also 2
    const R = READINGS.reverse;
    expect(R.reading.y1 - R.a * R.reading.x1).toBe(3);
    for (const p of [READINGS.main, READINGS.down, READINGS.clara]) {
      const { a, b } = fromReadings(p);
      for (const x of [0, p.x1, p.x2]) expect(a * x + b).toBeLessThanOrEqual(FRAMES.monte.yMax);
      expect(b).toBeGreaterThanOrEqual(0);
    }
    // Clara's cabin (3 a second from the ground) stays in the shaft until the second reading
    expect((READINGS.clara.y1 / READINGS.clara.x1) * READINGS.clara.x2).toBeLessThanOrEqual(FRAMES.monte.yMax);
    expect(holesOf(place('monte').set.copy)).toEqual(['3', '2', '3', '2']);
  });
  it('no window uses a word a LATER place introduces (A7)', () => {
    const text = (w) =>
      [w.title, w.idea, w.formula, ...w.method, w.trap, w.exam.ask, ...w.exam.answer, w.short].join(' ');
    const later = {
      affine: [/droite/i, /ordonnée à l’origine/i, /coefficient directeur/i],
      droite: [/coefficient directeur/i],
      signes: [],
      calcul: [],
    };
    for (const [k, words] of Object.entries(later))
      for (const re of words) expect(text(STORY.windows[k]), `${k} ${re}`).not.toMatch(re);
    for (const w of Object.values(STORY.windows)) expect(['lift', 'line', 'signs', 'calc']).toContain(w.lab.kind);
  });
  it('every formula of the story is KaTeX: no bare f(x) or « = » outside the dollars', () => {
    const texts = [];
    const walk = (v) => {
      if (typeof v === 'string') texts.push(v);
      else if (typeof v === 'function') texts.push(String(v(2, 3, 4, 5, 6)));
      else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => k !== 'formula' && walk(x));
    };
    walk({ ...STORY, voice: null });
    for (const t of texts) {
      const plain = t.split(/\$[^$]*\$/).join(' ');
      expect(plain, t).not.toMatch(/[a-z]\(x\)|\d\s*[=×÷]\s*\d|\\[a-z]+/);
      expect(t.split('$').length % 2, t).toBe(1);
    }
  });
});

describe('the voice', () => {
  const lines = Object.entries(STORY.voice.lines);
  it('every fixed sentence is voiced, read aloud without a formula sign', () => {
    expect(lines.length).toBeGreaterThan(90);
    for (const [id, l] of lines) {
      expect(l.say, id).toBeTruthy();
      expect(l.say, id).not.toMatch(/[$\\{}=<>+×÷−]|TODO|undefined|\d-\d/);
      expect(l.screen, id).toBeTruthy();
    }
  });
  it('a formula is read the way it is said', () => {
    expect(spoken('$h(x) = 2x + 3$')).toBe('h de x égale 2 x plus 3');
    expect(spoken('$2x - 3 = 21$')).toBe('2 x moins 3 égale 21');
    expect(spoken('$a < 0$ et $b = -3$')).toBe('a inférieur à 0 et b égale moins 3');
    expect(spoken('$a = \\dfrac{13 - 5}{6 - 2} = 2$')).toBe('a égale 13 moins 5, divisé par 6 moins 2, égale 2');
    expect(spoken('le point $(0\\,;4)$')).toBe('le point le point 0, 4');
  });
});
