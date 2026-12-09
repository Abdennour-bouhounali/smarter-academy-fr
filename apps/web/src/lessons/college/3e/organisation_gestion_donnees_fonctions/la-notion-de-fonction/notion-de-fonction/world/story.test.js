// The story of « Le food-truck de Léa »: playable by kit2d, its numbers re-computed, its windows in order, its voice clean.
import { describe, expect, it } from 'vitest';
import { holesOf } from '../../../../../../common/gameworld/kit2d/copy';
import { storyErrors } from '../../../../../../common/gameworld/kit2d/world2d';
import { programmeFault, runOf } from '../../../../../../common/gameworld/foodTruck/places/comptoir';
import { squareRoots } from '../../../../../../common/gameworld/foodTruck/places/ticket';
import { CREPES, HOOK, SQUARES, STORY, TILL, g } from './story';
import { spoken } from './voice';

const place = (id) => STORY.places.find((p) => p.id === id);
const till = [
  { op: 'times', n: TILL.a },
  { op: 'plus', n: TILL.b },
];

describe('the story', () => {
  it('holds everything a kit2d world needs', () => {
    expect(storyErrors(STORY)).toEqual([]);
  });
  it('three places, one learning point each, in the order of the windows', () => {
    expect(STORY.places.map((p) => p.id)).toEqual(['comptoir', 'ecran', 'ticket']);
    expect(STORY.places.map((p) => p.module)).toEqual([1, 2, 3]);
    expect(STORY.places.map((p) => p.key)).toEqual(Object.keys(STORY.windows));
    expect(Object.keys(STORY.windows)).toEqual(['image', 'notation', 'mots']);
  });
  it('the opening problem: g(9) = 39 ≤ 40 — the kitty is enough; by instinct (4 + 3) × 9 = 63 says « no »', () => {
    expect(g(HOOK.wraps)).toBe(39);
    expect(g(HOOK.wraps) <= HOOK.kitty).toBe(true);
    expect((TILL.a + TILL.b) * HOOK.wraps > HOOK.kitty).toBe(true);
    expect(STORY.hook.right).toBe('yes');
    expect(holesOf(STORY.hook.problem)).toEqual(['39', 'l’image', 'suffit']);
  });
  it('the opening answer (39 for 9 wraps) is never shown by a place before the end', () => {
    const shown = [
      ...place('comptoir').set.serve,
      ...place('comptoir').set.predict,
      ...place('ecran').set.predict,
      ...place('ecran').set.receipts.map((r) => r.x),
      ...place('ticket').set.lost.flatMap((l) => l.bench),
    ];
    expect(shown).not.toContain(HOOK.wraps);
    expect(place('ticket').set.predict).not.toContain(g(HOOK.wraps));
  });
  it('a check-up or last-round question never lists its right answer among the wrong ones', () => {
    for (const q of [...STORY.check.questions, ...STORY.rush.questions]) {
      expect(q.wrong.map(([t]) => t)).not.toContain(q.right);
      expect(q.wrong).toHaveLength(2);
      expect(STORY.check.topics[q.topic] ?? STORY.windows[q.key], q.q).toBeTruthy();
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
    expect(lists.length).toBeGreaterThanOrEqual(11);
    for (const l of lists) {
      expect(l.filter((o) => o.right)).toHaveLength(1);
      for (const o of l.filter((x) => !x.right)) expect(o.why, o.text).toBeTruthy();
      for (const o of l) if (o.family) expect(STORY.families[o.family], o.family).toBeTruthy();
    }
  });
  it('the counter: the board’s two right tiles make the till g; every wrong order is told by its own fault', () => {
    const S = place('comptoir').set;
    const tile = (id) => S.tiles.find((t) => t.id === id);
    expect(runOf(3, [tile('t4'), tile('p3')])).toEqual([3, 12, 15]);
    for (const x of [...S.serve, ...S.predict]) expect(runOf(x, till).at(-1)).toBe(g(x));
    expect(programmeFault([tile('p3'), tile('t4')])).toBe('once'); // (x + 3) × 4
    expect(programmeFault([tile('t4'), tile('t3')])).toBe('noFee');
    expect(programmeFault([tile('t3'), tile('p4')])).toBe('other');
    // the third customer orders the first one's number again: same number in, same price out
    expect(S.serve[2]).toBe(S.serve[0]);
    // the estimate by eye: 10 wraps against 40 € (43: « plus »)
    expect(g(S.predict[0]) > S.estimate).toBe(true);
    expect(CREPES.a * CREPES.x + CREPES.b).toBe(17);
    expect((S.clara.x + 3) * 4).toBe(S.clara.says);
    expect(S.clara.says).not.toBe(g(S.clara.x));
    expect(holesOf(S.copy)).toEqual(['33', '5', '2', '48']);
  });
  it('the screen: its receipts, the impossible one, the calls — all g', () => {
    const S = place('ecran').set;
    expect(S.receipts.map((r) => g(r.x))).toEqual([27, 11]);
    expect(S.pair.wrong).not.toBe(g(S.pair.x));
    expect(g(S.predict[0]) > S.estimate).toBe(true);
    expect(g(S.clara.x)).toBe(31);
    expect(holesOf(S.copy)).toEqual(['3', '11', '3', '11']);
  });
  it('the lost ticket: each price has exactly ONE customer on its bench; the calls have whole antecedents', () => {
    const S = place('ticket').set;
    for (const L of S.lost) expect(L.bench.filter((x) => g(x) === L.price)).toHaveLength(1);
    expect(S.lost.map((L) => (L.price - 3) / 4)).toEqual([5, 10]);
    expect(g(S.words.x)).toBe(23);
    for (const p of S.predict) expect(Number.isInteger((p - 3) / 4), String(p)).toBe(true);
    expect(squareRoots(SQUARES.cards, SQUARES.target).sort((a, b) => a - b)).toEqual([-3, 3]);
    expect(holesOf(S.copy)).toEqual(['13', '4', '4', '13']);
  });
  it('no window uses a word a LATER place introduces (A7)', () => {
    const text = (w) =>
      [w.title, w.idea, w.formula, ...w.method, w.trap, w.exam.ask, ...w.exam.answer, w.short].join(' ');
    const later = {
      image: [/antécédent/i, /g\(/, /\\longmapsto/, /notation/i],
      notation: [/antécédent/i],
      mots: [],
    };
    for (const [k, words] of Object.entries(later))
      for (const re of words) expect(text(STORY.windows[k]), `${k} ${re}`).not.toMatch(re);
    for (const w of Object.values(STORY.windows)) expect(['till', 'note', 'words']).toContain(w.lab.kind);
  });
  it('every formula of the story is KaTeX: no bare g(x) or « = » outside the dollars', () => {
    const texts = [];
    const walk = (v) => {
      if (typeof v === 'string') texts.push(v);
      else if (typeof v === 'function') texts.push(String(v(2, 3, 4)));
      else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => k !== 'formula' && walk(x));
    };
    walk({ ...STORY, voice: null });
    for (const t of texts) {
      const plain = t.split(/\$[^$]*\$/).join(' ');
      expect(plain, t).not.toMatch(/[a-z]\((x|\d+)\)|\d\s*[=×÷]\s*\d|\\[a-z]+/);
      expect(t.split('$').length % 2, t).toBe(1);
    }
  });
});

describe('the voice', () => {
  const lines = Object.entries(STORY.voice.lines);
  it('every fixed sentence is voiced, read aloud without a formula sign', () => {
    expect(lines.length).toBeGreaterThan(70);
    for (const [id, l] of lines) {
      expect(l.say, id).toBeTruthy();
      expect(l.say, id).not.toMatch(/[$\\{}=<>+×÷−€]|TODO|undefined|\d-\d/);
      expect(l.screen, id).toBeTruthy();
    }
  });
  it('a formula is read the way it is said', () => {
    expect(spoken('$g(6) = 27$')).toBe('g de 6 égale 27');
    expect(spoken('$g : 6 \\longmapsto 27$')).toBe('g associe à 6 le nombre 27');
    expect(spoken('$k(x) = x^2$')).toBe('k de x égale x au carré');
    expect(spoken('4 € le wrap')).toBe('4 euros le wrap');
  });
});
