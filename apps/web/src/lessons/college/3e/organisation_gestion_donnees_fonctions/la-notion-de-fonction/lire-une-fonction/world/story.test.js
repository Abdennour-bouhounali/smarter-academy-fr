// The story of « Le club fusée »: playable by kit2d, its numbers re-computed, its windows in order, its voice clean.
import { describe, expect, it } from 'vitest';
import { FRAME_G as FRAME, heightAt, landAt } from '../../../../../../common/gameworld/rocketClub/field';
import { holesOf } from '../../../../../../common/gameworld/kit2d/copy';
import { storyErrors } from '../../../../../../common/gameworld/kit2d/world2d';
import { BALCONY, CHUTE, PLAN, STORY } from './story';
import { spoken } from './voice';

const place = (id) => STORY.places.find((p) => p.id === id);
const f = (x) => 2 * x * (5 - x); // the carnet's brevet copy
/** The height of a flight at t seconds, computed again here (an oracle of its own): the climb t(a − t), then, for the
 * parachute flight, 1 m a second down from the top. */
const heightOf = (F, t) => {
  if (F.kind === 'plain') return t * (F.a - t);
  const peak = F.top * (F.a - F.top);
  return t <= F.top ? t * (F.a - t) : Math.max(0, peak - F.rate * (t - F.top));
};
const landOf = (F) => (F.kind === 'plain' ? F.a : F.top + (F.top * (F.a - F.top)) / F.rate);
const near = (a, b) => Math.abs(a - b) < 1e-9;
/** The whole seconds at which a flight is at height y (the antecedents the grid shows). */
const timesAt = (F, y) => Array.from({ length: landOf(F) + 1 }, (_, t) => t).filter((t) => heightOf(F, t) === y);

describe('the story', () => {
  it('holds everything a kit2d world needs', () => {
    expect(storyErrors(STORY)).toEqual([]);
  });
  it('three places in the order of the windows; the balcony proves the last two (P3 and P4)', () => {
    expect(STORY.places.map((p) => p.id)).toEqual(['carnet', 'video', 'balcon']);
    expect(STORY.places.map((p) => p.module)).toEqual([1, 2, [3, 4]]);
    expect(Object.keys(STORY.windows)).toEqual(['tableau', 'image', 'antecedents', 'sens']);
    expect(STORY.places.map((p) => p.key)).toEqual(['tableau', 'image', 'antecedents']);
  });
  it('the flights: h(t) = t(6 − t), and the parachute flight — 9 m at 3 s, then 1 m a second down to 12 s', () => {
    for (let t = 0; t <= 6; t += 0.5) expect(heightOf(PLAN, t)).toBe(t * (6 - t));
    expect(landOf(PLAN)).toBe(6);
    expect([0, 1, 2, 3, 4, 5, 6, 8, 10, 12].map((t) => heightOf(CHUTE, t))).toEqual([0, 5, 8, 9, 8, 7, 6, 4, 2, 0]);
    expect(landOf(CHUTE)).toBe(12);
    // the world draws with the same functions
    for (const F of [PLAN, CHUTE]) {
      expect(landAt(F)).toBe(landOf(F));
      for (let t = 0; t <= landOf(F); t += 0.25)
        expect(near(heightAt(F, t), heightOf(F, t)), `${F.kind} ${t}`).toBe(true);
    }
  });
  it('the field’s grid holds both flights', () => {
    expect(FRAME.xMax).toBeGreaterThanOrEqual(landOf(CHUTE));
    expect(FRAME.yMax).toBe(heightOf(CHUTE, CHUTE.top));
  });
  it('the opening problem: the table is the parachute flight; 8 has two antecedents, 2 and 4 — Inès sees it twice', () => {
    expect(timesAt(CHUTE, BALCONY)).toEqual([2, 4]);
    expect(STORY.hook.right).toBe('two');
    expect(STORY.hook.problem.ask).toContain('h(t) & 0 & 5 & 8 & 9 & 8 & 7');
    expect([0, 1, 2, 3, 4, 5].map((t) => heightOf(CHUTE, t))).toEqual([0, 5, 8, 9, 8, 7]);
    expect(holesOf(STORY.hook.problem)).toEqual(['8', '2', '4', 'deux fois']);
  });
  it('a check-up or last-round question never lists its right answer among the wrong ones', () => {
    for (const q of [...STORY.check.questions, ...STORY.rush.questions]) {
      expect(q.wrong.map(([t]) => t)).not.toContain(q.right);
      expect(q.wrong).toHaveLength(2);
      expect(STORY.check.topics[q.topic] ?? STORY.windows[q.key], q.q).toBeTruthy();
    }
    expect(STORY.check.questions).toHaveLength(6);
    // the check-up's sums, computed again
    expect(2 * 3 + 1).toBe(7);
    expect(2 * (5 - 2)).toBe(6);
    // the last round's: x(8 − x) at 2 is 12
    expect(2 * (8 - 2)).toBe(12);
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
  it('the notebook: the columns he computes, Maya’s mirror, Hugo’s forgotten parenthesis, the brevet copy', () => {
    const S = place('carnet').set;
    expect(S.compute.map((t) => heightOf(PLAN, t))).toEqual([8, 9, 8]);
    expect(heightOf(PLAN, S.mirror)).toBe(heightOf(PLAN, 1));
    for (const t of S.carry) expect(heightOf(PLAN, t)).toBeLessThanOrEqual(FRAME.yMax);
    for (const t of S.predict) expect(Number.isInteger(t)).toBe(false);
    expect(S.predict.map((t) => heightOf(PLAN, t))).toEqual([2.75, 8.75, 2.75]);
    expect(S.hugo.t * 6 - S.hugo.t).toBe(S.hugo.says);
    expect(S.hugo.says).not.toBe(heightOf(PLAN, S.hugo.t));
    expect([f(1), f(2), f(4)]).toEqual([8, 12, 8]);
    expect(holesOf(S.copy)).toEqual(['8', '12', '8', '12']);
  });
  it('the video: its readings are whole metres; Tom read 2 on the mast and found a time', () => {
    const S = place('video').set;
    for (const t of [...S.reads, ...S.log, ...S.predict])
      expect(Number.isInteger(heightOf(CHUTE, t)), String(t)).toBe(true);
    expect(S.reads.map((t) => heightOf(CHUTE, t))).toEqual([5, 8, 2]);
    expect(S.log).toContain(S.logAsk);
    expect(heightOf(CHUTE, S.logAsk)).toBe(8);
    expect(timesAt(CHUTE, S.tom.t)).toContain(S.tom.says);
    expect(S.tom.says).not.toBe(heightOf(CHUTE, S.tom.t));
    expect([heightOf(CHUTE, 4), heightOf(CHUTE, 12)]).toEqual([8, 0]);
    expect(holesOf(S.copy)).toEqual(['8', '0', '8']);
  });
  it('the balcony: two antecedents at 8 and 5, one at 9 (the top), none at 10; the reports read the flight', () => {
    const S = place('balcon').set;
    expect(timesAt(CHUTE, S.balcony)).toEqual([2, 4]);
    expect(timesAt(CHUTE, S.gutter)).toEqual([3]);
    expect(timesAt(CHUTE, S.antenna)).toEqual([]);
    expect(timesAt(CHUTE, S.window)).toEqual([1, 7]);
    expect(S.report.map((r) => r.fact)).toEqual(['$h(4) = 8$', '$h(12) = 0$']);
    expect(holesOf(S.copy)).toEqual(['1', '7', 'un seul', '7']);
  });
  it('the windows’ examples are the flights’ own numbers', () => {
    expect([1, 3].map((x) => x * (4 - x))).toEqual([3, 3]);
    expect([heightOf(CHUTE, 6), heightOf(CHUTE, 10)]).toEqual([6, 2]);
    expect(timesAt(CHUTE, 5)).toEqual([1, 7]);
    expect(heightOf(CHUTE, 7)).toBe(5);
    expect(heightOf(PLAN, 2)).toBe(8);
    for (const w of Object.values(STORY.windows)) expect(['table', 'image', 'level', 'say']).toContain(w.lab.kind);
  });
  it('no window uses a word a LATER window introduces (A7)', () => {
    const text = (w) =>
      [w.title, w.idea, w.formula, ...w.method, w.trap, w.exam.ask, ...w.exam.answer, w.short].join(' ');
    for (const k of ['tableau', 'image']) expect(text(STORY.windows[k]), k).not.toMatch(/antécédent/i);
  });
  it('every formula of the story is KaTeX: no bare h(t) or « = » outside the dollars', () => {
    const texts = [];
    const walk = (v) => {
      if (typeof v === 'string') texts.push(v);
      else if (typeof v === 'function') texts.push(String(v(2, 3, 4)));
      else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => k !== 'formula' && walk(x));
    };
    walk({ ...STORY, voice: null });
    for (const t of texts) {
      const plain = t.split(/\$[^$]*\$/).join(' ');
      expect(plain, t).not.toMatch(/\b[a-z]\((x|t|\d+)\)|\d\s*[=×÷]\s*\d|\\[a-z]+/);
      expect(t.split('$').length % 2, t).toBe(1);
    }
  });
  it('never the word « faux »', () => {
    expect(/\bfaux\b|\bfausse\b/i.test(JSON.stringify({ ...STORY, voice: null }))).toBe(false);
  });
});

describe('the voice', () => {
  const lines = Object.entries(STORY.voice.lines);
  it('every fixed sentence is voiced, read aloud without a formula sign', () => {
    expect(lines.length).toBeGreaterThan(60);
    for (const [id, l] of lines) {
      expect(l.say, id).toBeTruthy();
      expect(l.say, id).not.toMatch(/[$\\{}=<>+×÷−€&_]|TODO|undefined|\d-\d|mètresètres/);
      expect(l.screen, id).toBeTruthy();
    }
  });
  it('a formula is read the way it is said', () => {
    expect(spoken('$h(4) = 8$')).toBe('h de 4 égale 8');
    expect(spoken('$h(t) = t(6 - t)$')).toBe('h de t égale t fois, parenthèse 6 moins t');
    expect(spoken('Le point $A(4\\,;\\,1)$ est…')).toBe('Le point A de coordonnées 4 et 1 est…');
    expect(spoken('à 8 m de haut, au bout de 1 s')).toBe('à 8 mètres de haut, au bout de 1 seconde');
    expect(spoken('Je marque TOUS les points')).toBe('Je marque tous les points');
    expect(spoken('d’ordonnée 6 s’écrit')).toBe('d’ordonnée 6 s’écrit');
    expect(spoken('$h(\\underbrace{4}_{\\text{s}}) = \\underbrace{8}_{\\text{m}}$')).not.toMatch(/[{}\\_]/);
  });
});
