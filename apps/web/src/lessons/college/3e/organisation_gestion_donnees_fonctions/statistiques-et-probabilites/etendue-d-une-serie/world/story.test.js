// The story of « La journée au verger »: playable by kit2d, its numbers re-computed, its windows in order, its voice clean.
import { describe, expect, it } from 'vitest';
import { meanOf, medianOf, rangeOf } from '../../../../../../common/gameworld/orchardDay/field';
import { holesOf } from '../../../../../../common/gameworld/kit2d/copy';
import { storyErrors } from '../../../../../../common/gameworld/kit2d/world2d';
import { HOOK, PICKERS, STORY, TEAMS } from './story';
import { spoken } from './voice';

const place = (id) => STORY.places.find((p) => p.id === id);
const near = (a, b) => Math.abs(a - b) < 1e-9;
// an oracle of its own: the three indicators, computed again here without the world's functions
const sum = (s) => s.reduce((a, b) => a + b, 0);
const mean = (s) => sum(s) / s.length;
const range = (s) => Math.max(...s) - Math.min(...s);
const median = (s) => {
  const t = [...s].sort((a, b) => a - b);
  const n = t.length;
  return n % 2 ? t[(n - 1) / 2] : (t[n / 2 - 1] + t[n / 2]) / 2;
};
const MORNING = PICKERS.map((p) => p.n);

describe('the story', () => {
  it('holds everything a kit2d world needs', () => {
    expect(storyErrors(STORY)).toEqual([]);
  });
  it('three places in the order of the windows, one learning point each', () => {
    expect(STORY.places.map((p) => p.id)).toEqual(['cueillette', 'partage', 'concours']);
    expect(STORY.places.map((p) => p.module)).toEqual([1, 2, 3]);
    expect(Object.keys(STORY.windows)).toEqual(['etendue', 'centre', 'comparer']);
    expect(STORY.places.map((p) => p.key)).toEqual(['etendue', 'centre', 'comparer']);
    for (const p of STORY.places) expect(p.name.length, p.name).toBeLessThanOrEqual(14);
  });
  it('the world computes with the same indicators as the oracle', () => {
    const series = [MORNING, HOOK.pommes, HOOK.poires, TEAMS.a.series, TEAMS.b.series, [8, 13, 10, 6, 12, 11]];
    for (const s of series) {
      expect(near(meanOf(s), mean(s))).toBe(true);
      expect(medianOf(s)).toBe(median(s));
      expect(rangeOf(s)).toBe(range(s));
    }
  });
  it('the opening problem: the same mean, 7; ranges 2 and 10 — the Pommes are the more regular', () => {
    expect([mean(HOOK.pommes), mean(HOOK.poires)]).toEqual([7, 7]);
    expect([range(HOOK.pommes), range(HOOK.poires)]).toEqual([2, 10]);
    expect(STORY.hook.right).toBe('pommes');
    expect(holesOf(STORY.hook.problem)).toEqual(['7', '7', '2', '10', 'les Pommes']);
  });
  it('a check-up or last-round question never lists its right answer among the wrong ones', () => {
    for (const q of [...STORY.check.questions, ...STORY.rush.questions]) {
      expect(q.wrong.map(([t]) => t)).not.toContain(q.right);
      expect(q.wrong).toHaveLength(2);
      expect(STORY.check.topics[q.topic] ?? STORY.windows[q.key], q.q).toBeTruthy();
    }
    expect(STORY.check.questions).toHaveLength(6);
    expect(STORY.rush.questions).toHaveLength(5);
    // their numbers, computed again
    expect([mean([4, 10]), mean([6, 8, 10]), median([2, 5, 9]), 3 + 4]).toEqual([7, 8, 5, 7]);
    expect([range([3, 8, 5, 12, 7]), 6 + 10, median([7, 2, 9, 4, 5]), mean([4, 9, 6, 5])]).toEqual([9, 16, 5, 6]);
    expect([mean([7, 2, 9, 4, 5]), median([4, 9, 6, 5])]).toEqual([5.4, 5.5]);
    expect([range([2, 4, 7]), median([3, 5, 8, 10]), mean(MORNING)]).toEqual([5, 6.5, 7]);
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
  it('the picking: the ribbon runs from 4 to 11 (7); the table’s range is read on its values; the tarps', () => {
    const S = place('cueillette').set;
    expect([Math.min(...MORNING), Math.max(...MORNING), range(MORNING)]).toEqual([4, 11, 7]);
    // only the pair (least, greatest) holds every stack
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 5; j++) {
        const lo = Math.min(MORNING[i], MORNING[j]);
        const hi = Math.max(MORNING[i], MORNING[j]);
        const holds = MORNING.every((n) => n >= lo && n <= hi);
        expect(holds, `${i}${j}`).toBe(lo === 4 && hi === 11);
      }
    expect(range(S.table.values)).toBe(8);
    expect(range(S.table.counts)).toBe(6); // the trap: the counts
    for (const p of S.predict) {
      expect(range(p.series), String(p.series)).toBe(p.range);
      const hidden = p.series[p.hide];
      expect([Math.min(...p.series), Math.max(...p.series)]).toContain(hidden);
      // the hidden stack is the ONLY one at its extreme
      expect(p.series.filter((n) => n === hidden)).toHaveLength(1);
      expect(Math.max(...p.series)).toBeLessThanOrEqual(13);
    }
    expect(S.hugo.says).toBe(Math.max(...MORNING));
    expect(holesOf(S.copy)).toEqual(['21', '8', '13']);
    expect(range([14, 8, 17, 10, 21])).toBe(13);
  });
  it('the sharing: 35 crates level at 7; the photo’s middle is 6; the predictions; Hugo’s 4 is the written middle', () => {
    const S = place('partage').set;
    expect([sum(MORNING), mean(MORNING), median(MORNING)]).toEqual([35, 7, 6]);
    expect(MORNING[2]).toBe(S.hugo.says); // the middle of the list as it is written
    for (const p of S.predictMean) {
      expect(Number.isInteger(mean(p.series)), String(p.series)).toBe(true);
      expect(p.names).toHaveLength(p.series.length);
      expect(Math.max(...p.series)).toBeLessThanOrEqual(12);
    }
    expect(S.predictMean.map((p) => mean(p.series))).toEqual([6, 7, 5]);
    expect(S.predictMedian.map((z) => median([...MORNING, z]))).toEqual([6.5, 7, 7.5]);
    // Zéro never stands on a value already taken on the number line
    for (const z of S.predictMedian) expect(MORNING).not.toContain(z);
    expect(holesOf(S.copy)).toEqual(['10', '10', '11', '10,5']);
    expect([mean([8, 13, 10, 6, 12, 11]), median([8, 13, 10, 6, 12, 11])]).toEqual([10, 10.5]);
  });
  it('the contest: the same mean AND median, 8; ranges 4 and 8; each predicted pair has one more regular team', () => {
    const S = place('concours').set;
    const [a, b] = [S.teams.a.series, S.teams.b.series];
    expect([mean(a), mean(b), median(a), median(b)]).toEqual([8, 8, 8, 8]);
    expect([range(a), range(b)]).toEqual([4, 8]);
    for (const p of S.predict) {
      expect(mean(p.a), String(p.a)).toBe(mean(p.b));
      expect(range(p.a)).not.toBe(range(p.b));
      expect(Math.max(...p.a, ...p.b)).toBeLessThanOrEqual(14);
    }
    // the more regular team is not always on the same side
    expect(S.predict.map((p) => (range(p.a) < range(p.b) ? 'a' : 'b'))).toEqual(['a', 'b', 'b']);
    expect(holesOf(S.copy)).toEqual(['9', '9', '2', '8', 'Paul']);
    const [paul, jade] = [
      [8, 9, 10, 9, 9],
      [5, 13, 9, 12, 6],
    ];
    expect([mean(paul), mean(jade), range(paul), range(jade)]).toEqual([9, 9, 2, 8]);
  });
  it('the windows’ examples are the story’s own numbers; each lab is one the world draws', () => {
    expect(range([12, 7, 15, 9, 20])).toBe(13);
    expect([mean([6, 10, 7, 13, 9]), median([6, 10, 7, 13, 9])]).toEqual([9, 9]);
    expect([mean([9, 10, 11]), mean([4, 10, 16]), range([9, 10, 11]), range([4, 10, 16])]).toEqual([10, 10, 2, 12]);
    for (const w of Object.values(STORY.windows)) expect(['range', 'centre', 'compare']).toContain(w.lab.kind);
  });
  it('every formula of the story is KaTeX: no bare calculation outside the dollars', () => {
    const texts = [];
    const walk = (v) => {
      if (typeof v === 'string') texts.push(v);
      else if (typeof v === 'function') texts.push(String(v(2, 3, 4, 5)));
      else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => k !== 'formula' && walk(x));
    };
    walk({ ...STORY, voice: null });
    for (const t of texts) {
      const plain = t.split(/\$[^$]*\$/).join(' ');
      expect(plain, t).not.toMatch(/\d\s*[=×÷]\s*\d|\d\s+[-+]\s+\d|\\[a-z]+/);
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
      expect(l.say, id).not.toMatch(/[$\\{}=<>+×÷−€&_;]|TODO|undefined|\d-\d|\bMme\b/);
      expect(l.screen, id).toBeTruthy();
    }
  });
  it('a formula is read the way it is said', () => {
    expect(spoken('$11 - 4 = 7$')).toBe('11 moins 4 égale 7');
    expect(spoken('$\\frac{35}{5} = 7$')).toBe('35 sur 5 égale 7');
    expect(spoken('$35 \\div 5 = 7$')).toBe('35 divisé par 5 égale 7');
    expect(spoken('$5{,}4$')).toBe('5,4');
    expect(spoken('Les Pommes : 6 ; 7 ; 8.')).toBe('Les Pommes: 6, 7, 8.');
    expect(spoken('le verger de Mme Roux')).toBe('le verger de Madame Roux');
    expect(spoken('1) Calcule la moyenne. 2) Compare.')).toBe('Un: Calcule la moyenne. Deux: Compare.');
    expect(spoken('Le ruban doit tenir TOUTES les piles')).toBe('Le ruban doit tenir toutes les piles');
  });
});
