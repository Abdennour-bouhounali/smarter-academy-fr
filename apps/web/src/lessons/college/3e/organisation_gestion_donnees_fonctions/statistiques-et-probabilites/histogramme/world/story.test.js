// The story of « La pesée des cartables »: playable by kit2d, its numbers re-computed, its windows in order, its words
// born where the lesson names them, its voice clean.
import { describe, expect, it } from 'vitest';
import { holesOf } from '../../../../../../common/gameworld/kit2d/copy';
import { storyErrors } from '../../../../../../common/gameworld/kit2d/world2d';
import { LAB_RANGE, labLines } from '../../../../../../common/gameworld/schoolbagDay/labs';
import departementSrc from '../../../../../../common/gameworld/schoolbagDay/places/departement.js?raw';
import peseeSrc from '../../../../../../common/gameworld/schoolbagDay/places/pesee.js?raw';
import tilleulsSrc from '../../../../../../common/gameworld/schoolbagDay/places/tilleuls.js?raw';
import { ACACIAS, LAC, MINE, OTHERS, PLAINE, POSTER, RIVIERE, SHEET, STORY, STRIP, SURVEY } from './story';
import { spoken } from './voice';

const place = (id) => STORY.places.find((p) => p.id === id);
// AN ORACLE OF ITS OWN, without the world's functions: the masses (tenths of a kg) of [lo ; hi[ counted one by one
const inBand = (masses, lo, hi = lo + 1) => masses.filter((m) => m >= 10 * lo && m < 10 * hi).length;
const heights = (masses, from, to) => Array.from({ length: to - from }, (_, i) => inBand(masses, from + i));
const sum = (list) => list.reduce((s, v) => s + v, 0);
// the bags of [lo ; hi[ kg read on a table of heights whose first class opens at `start`
const group = (counts, start, lo, hi) => sum(counts.filter((_, i) => start + i >= lo && start + i < hi));
const right = (list) => list.filter((c) => c.right).map((c) => c.text);
/** Every text of a part of the story (a function is called on plain numbers). */
const textsOf = (part) => {
  const out = [];
  const walk = (v) => {
    if (typeof v === 'string') out.push(v);
    else if (typeof v === 'function') out.push(String(v(2, 3, 4, 5)));
    else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => k !== 'formula' && walk(x));
  };
  walk(part);
  return out;
};

describe('the story', () => {
  it('holds everything a kit2d world needs', () => {
    expect(storyErrors(STORY)).toEqual([]);
  });
  it('three places, three windows in the order of the pack’s coach', () => {
    expect(STORY.places.map((p) => p.id)).toEqual(['pesee', 'tilleuls', 'departement']);
    expect(STORY.places.map((p) => p.module)).toEqual([1, 2, 3]);
    expect(Object.keys(STORY.windows)).toEqual(['classes', 'tracer', 'groupe']);
    expect(STORY.places.map((p) => p.key)).toEqual(['classes', 'tracer', 'groupe']);
    for (const p of STORY.places) expect(p.name.length, p.name).toBeLessThanOrEqual(14);
  });
  it('the opening question: la Rivière has MORE heavy bags (18 > 12), les Acacias the larger share (48 % > 45 %)', () => {
    expect([sum(ACACIAS), sum(RIVIERE)]).toEqual([25, 40]);
    const heavy = [group(ACACIAS, SURVEY.start, 6, 9), group(RIVIERE, SURVEY.start, 6, 9)];
    expect(heavy).toEqual([12, 18]);
    expect([(100 * 12) / 25, (100 * 18) / 40]).toEqual([48, 45]);
    expect(STORY.hook.right).toBe('acacias');
    expect(holesOf(STORY.hook.problem)).toEqual(['comprise', '12', '18', '25', '40', '48', '45', 'aux Acacias']);
    // the picture draws the two weighings as they are, and the copy's table prints the same heights
    expect(STORY.hook.surveys.series.map((s) => s.counts)).toEqual([ACACIAS, RIVIERE]);
    expect(STORY.hook.problem.table.rows.map((r) => r.slice(1).map(Number))).toEqual([ACACIAS, RIVIERE]);
    expect(STORY.hook.problem.table.head).toHaveLength(SURVEY.count + 1);
    // the board of the question is 9 cells high: no bar is cut
    expect(Math.max(...ACACIAS, ...RIVIERE)).toBeLessThanOrEqual(9);
  });
  it('the weighing: 20 bags, columns of 1, 2, 3, 7, 4, 2 and 1; 6 kg sharp opens the column from 6 to 7', () => {
    const S = place('pesee').set;
    const all = [...MINE, ...OTHERS];
    expect(all).toHaveLength(20);
    expect(new Set(all).size).toBe(20); // a token is known by its mass
    expect(heights(all, 2, 9)).toEqual([1, 2, 3, 7, 4, 2, 1]);
    expect(Math.max(...heights(all, 2, 9))).toBeLessThanOrEqual(8); // the board is 8 cells high
    // his six bags: 5,9 then 6,0 side by side on the bound, and three masses ON a bound in all
    expect(MINE).toEqual(expect.arrayContaining([59, 60]));
    expect(MINE.filter((m) => m % 10 === 0)).toEqual([60, 30, 80]);
    expect(MINE[0] % 10).not.toBe(0); // the first gesture is a plain one
    // the column he reads: 4 bags — a height that is neither of its bounds (6 and 7 are numbers of the OTHER axis)
    expect(inBand(all, S.read)).toBe(4);
    expect([S.read, S.read + 1]).not.toContain(inBand(all, S.read));
    expect(right(S.why6)).toEqual(['Une tranche commence à 6 et s’arrête avant 7']);
    // the predictions: 5, 4 and 3 — each with a mass on the bound that closes or just under the one that opens
    const now = (c) => inBand(all, c.col) + inBand(c.masses, c.col);
    expect(S.predict.map(now)).toEqual([5, 4, 3]);
    for (const c of S.predict) {
      expect([c.col, c.col + 1], `column ${c.col}`).not.toContain(now(c));
      expect(inBand(c.masses, c.col), `column ${c.col}`).toBeLessThan(c.masses.length); // a mass falls elsewhere
      expect(inBand(c.masses, c.col), `column ${c.col}`).toBeGreaterThan(0);
      for (const m of c.masses) expect(m >= 20 && m < 90, `${m}`).toBe(true); // every grey token has a column
    }
    // the smudged token lies in the column from 7 to 8, which holds 2 tokens (the height he may type by mistake)
    expect(inBand(all, S.reverse)).toBe(2);
    expect(STORY.talk.pesee.reverseHeight).toContain('2,');
    // Hugo reads 5 under a column of 3 tokens: larger than his column, and the height of NO column
    expect(inBand(all, S.hugo.col)).toBe(3);
    expect(S.hugo.says).toBe(S.hugo.col + 1);
    expect(heights(all, 2, 9)).not.toContain(S.hugo.says);
    expect(STORY.talk.pesee.totalOne).toContain(String(Math.max(...heights(all, 2, 9))));
    // the copy: suitcases in bands of 2 kg
    expect(holesOf(S.copy)).toEqual(['ne contient pas', '12', '9', '24']);
    expect(S.copy.table.rows[0].slice(1).map(Number)).toEqual([3, 6, 9, 4, 2]);
    expect(3 + 6 + 9 + 4 + 2).toBe(24);
  });
  it('les Tilleuls: a strip of 18 bags cut in 2, 3, 7, 4 and 2; a raw sheet of 11 in 1, 2, 4, 3 and 1', () => {
    const S = place('tilleuls').set;
    expect(STRIP).toEqual([...STRIP].sort((a, b) => a - b));
    expect(new Set(STRIP).size).toBe(STRIP.length);
    expect(heights(STRIP, POSTER.start, POSTER.start + POSTER.count)).toEqual([2, 3, 7, 4, 2]);
    expect(STRIP).toHaveLength(18);
    expect(S.shown).toBe(inBand(STRIP, 3)); // Aya's own cut closes the first class
    // three pieces of the strip OPEN on a bound: cut one square too far and the piece holds « 5 kg pile »
    expect(STRIP.filter((m) => m % 10 === 0)).toEqual([40, 50, 60]);
    expect(heights(SHEET, 3, 8)).toEqual([1, 2, 4, 3, 1]);
    expect(SHEET).toHaveLength(11);
    expect(SHEET).not.toEqual([...SHEET].sort((a, b) => a - b)); // « en vrac »
    expect(STORY.windows.tracer.formula).toBe('1 + 2 + 4 + 3 + 1 = 11');
    // the predictions: the bar of ONE class of a raw sheet — 3, 4, 2 — whose opening bound is on the sheet
    expect(S.predict.map((c) => inBand(c.masses, c.lo))).toEqual([3, 4, 2]);
    for (const c of S.predict) {
      expect(c.masses).toHaveLength(8);
      expect(c.masses, `class ${c.lo}`).toContain(10 * c.lo);
      expect([c.lo, c.lo + 1], `class ${c.lo}`).not.toContain(inBand(c.masses, c.lo));
    }
    // Hugo counts a mass on a bound in BOTH classes: 2, 3, 5, 3, 1 — a band of 14 cells for 11 bags
    const twice = [3, 4, 5, 6, 7].map((lo) => SHEET.filter((m) => m >= 10 * lo && m <= 10 * (lo + 1)).length);
    expect(twice).toEqual([2, 3, 5, 3, 1]);
    expect(sum(twice)).toBe(14);
    expect(STORY.talk.tilleuls.hugo).toContain('2, 3, 5, 3 et 1');
    expect(STORY.talk.tilleuls.hugoQ).toContain('14 cases pour 11 cartables');
    // the late bag is past the poster's last bound: one class more, and the board has room for it
    expect(S.late).toBeGreaterThanOrEqual(10 * (POSTER.start + POSTER.count));
    expect(S.late).toBeLessThan(10 * (POSTER.start + POSTER.count + 1));
    // the torn bar: 17 bags, the four other bars count 9
    expect(S.torn.total - sum(S.torn.heights.filter((h) => h !== null))).toBe(8);
    expect(S.torn.heights.filter((h) => h === null)).toHaveLength(1);
    // the copy: twelve days of rain in classes of 5 mm
    const rain = [2, 13, 7, 15, 0, 9, 5, 19, 11, 4, 10, 6];
    expect(S.copy.ask).toContain(rain.join(' ; '));
    const byFive = [0, 5, 10, 15].map((lo) => rain.filter((v) => v >= lo && v < lo + 5).length);
    expect(byFive).toEqual([3, 4, 3, 2]);
    expect(holesOf(S.copy)).toEqual(['3', '4', '3', '2', '12', 'une fois', '4', '5']);
  });
  it('le Département: 11 of 25 is 44 %; 28 of 40 is 70 %; the groups 6, 13, 18, 21 and 4; 76 % of 25 is 19', () => {
    const S = place('departement').set;
    expect(sum(LAC)).toBe(25);
    const count = (g) => group(LAC, SURVEY.start, g.a, g.b);
    expect(S.groups.map(count)).toEqual([11, 6, 13]);
    expect((100 * 11) / 25).toBe(44);
    expect(4 * 25).toBe(100); // four copies of the square fill the plateau
    expect(PLAINE).toEqual({ group: 28, total: 40 });
    expect((100 * 28) / 40).toBe(70);
    expect(100 / 40).not.toBe(Math.round(100 / 40)); // no whole number of copies: the third one sticks out
    expect(S.predict.map(count)).toEqual([18, 21, 4]);
    expect(S.predict.map((g) => (100 * count(g)) / 25)).toEqual([72, 84, 16]);
    // a group's count is never the height of a bar: he cannot read it off one bar
    for (const g of [...S.groups, ...S.predict]) expect(LAC, `${g.a}–${g.b}`).not.toContain(count(g));
    // what Mme Perrin says is the group she means
    expect(S.groups.map((g) => g.say)).toEqual(['au moins 5 kg', 'moins de 4 kg', 'au moins 3 kg et moins de 5 kg']);
    expect(S.groups[1].a).toBe(SURVEY.start);
    expect(S.groups[0].b).toBe(SURVEY.start + SURVEY.count);
    expect((S.reverse.percent * S.reverse.total) / 100).toBe(19);
    // the trap: a bound inside a class — the two counts beside it are the wrong answers
    expect(S.trap.filter((c) => !c.right).map((c) => Number(c.text))).toEqual([
      group(LAC, SURVEY.start, 2, 6),
      group(LAC, SURVEY.start, 2, 5),
    ]);
    // the copy: the canteen's queue
    const queue = S.copy.table.rows[0].slice(1).map(Number);
    expect(sum(queue)).toBe(50);
    expect(queue[3] + queue[4]).toBe(16);
    expect((100 * 16) / 50).toBe(32);
    expect(holesOf(S.copy)).toEqual(['comprise', '9', '7', '16', '50', '32', 'plus grande', 'ouvrira']);
  });
  it('the windows’ examples, the tests’ questions and the labs are right', () => {
    expect(3 + 9 + 5 + 2).toBe(19);
    const six = [3, 8, 5, 1, 6, 9];
    expect([six.filter((v) => v < 5).length, six.filter((v) => v >= 5 && v < 10).length]).toEqual([2, 4]);
    expect([7 + 4, 3 + 6 + 7 + 4, (100 * 11) / 20]).toEqual([11, 20, 55]);
    expect([9, 10, 14, 15, 12].filter((v) => v >= 10 && v < 15)).toHaveLength(3);
    expect([6 + 3, (100 * 9) / 60]).toEqual([9, 15]);
    expect([3 + 6 + 5 + 2, 7 + 2, (100 * 7) / 28]).toEqual([16, 9, 25]);
    expect([4 + 9 + 2, 13 + 14 + 15]).toEqual([15, 42]);
    const W = STORY.windows;
    expect([W.classes.lab.kind, W.tracer.lab.kind, W.groupe.lab.kind]).toEqual(['classe', 'tracer', 'groupe']);
    expect(labLines(W.classes.lab, LAB_RANGE.classe[2])[1]).toBe('Sa barre monte de $4$ à $5$.');
    expect(labLines(W.tracer.lab, LAB_RANGE.tracer[2])[1]).toBe('Les hauteurs\u00a0: $1 + 2 + 4 + 4 + 1 = 12$.');
    expect(labLines(W.groupe.lab, LAB_RANGE.groupe[2])).toEqual([
      'Au moins $5$ kg\u00a0: $11$ cartables sur $25$.',
      '$\\dfrac{11}{25} = 0{,}44 = 44\\,\\%$',
    ]);
  });
  it('every question has ONE right answer and two wrong ones, each with its reason', () => {
    for (const q of [...STORY.check.questions, ...STORY.rush.questions]) {
      expect(q.wrong, q.q).toHaveLength(2);
      for (const [t, why] of q.wrong) {
        expect(t, q.q).not.toBe(q.right);
        expect(why.length, q.q).toBeGreaterThan(10);
      }
    }
    const lists = [
      ...STORY.rush.sort.map((s) => [s.text, s.choices]),
      ...STORY.places.flatMap((p) =>
        Object.entries(p.set)
          .filter(([, v]) => Array.isArray(v) && v[0]?.text)
          .map(([k, v]) => [`${p.id}.${k}`, v]),
      ),
    ];
    expect(lists.length).toBeGreaterThan(12);
    for (const [name, list] of lists) {
      expect(right(list), name).toHaveLength(1);
      for (const c of list.filter((x) => !x.right)) expect(c.why.length, `${name}: ${c.text}`).toBeGreaterThan(10);
    }
    // a wrong choice's family is one the story names
    for (const [name, list] of lists)
      for (const c of list) if (c.family) expect(Object.keys(STORY.families), name).toContain(c.family);
  });
  it('« classe », « borne », « histogramme », « amplitude » are born in the first window: not before it', () => {
    const before = [
      STORY.hello,
      STORY.hook.ask,
      STORY.hook.after,
      ...textsOf(STORY.check),
      ...textsOf(place('pesee').set),
    ];
    const talk = Object.entries(STORY.talk.pesee).filter(([k]) => k !== 'copy');
    for (const t of [...before, ...textsOf(Object.fromEntries(talk))])
      expect(t, t).not.toMatch(/\bclasses?\b|\bbornes?\b|histogramme|amplitude/i);
    expect(STORY.windows.classes.idea).toMatch(/classes de même amplitude/);
    expect(STORY.windows.classes.method[0]).toMatch(/borne/);
  });
  it('every sentence of a place’s talk is used by the place, and the place asks for none that is not written', () => {
    for (const [id, src] of [
      ['pesee', peseeSrc],
      ['tilleuls', tilleulsSrc],
      ['departement', departementSrc],
    ]) {
      const used = new Set([...src.matchAll(/\bT\.([A-Za-z0-9]+)/g)].map((m) => m[1]));
      const written = Object.keys(STORY.talk[id]);
      expect(
        written.filter((k) => !used.has(k)),
        `${id}: written, never said`,
      ).toEqual([]);
      expect(
        [...used].filter((k) => !written.includes(k)),
        `${id}: said, never written`,
      ).toEqual([]);
    }
  });
  it('every formula of the story is KaTeX: no bare calculation outside the dollars', () => {
    for (const t of textsOf({ ...STORY, voice: null })) {
      const plain = t.split(/\$[^$]*\$/).join(' ');
      expect(plain, t).not.toMatch(/\d\s*[=×÷]\s*\d|\d\s+[-+]\s+\d|\\[a-z]+/);
      expect(t.split('$').length % 2, t).toBe(1);
    }
  });
  it('never the word « faux »', () => {
    expect(/\bfaux\b|\bfausse\b/i.test(JSON.stringify({ ...STORY, voice: null }))).toBe(false);
  });
  it('a card is four lines at most: no fixed sentence Zéro says is longer than 150 characters', () => {
    for (const talk of Object.values(STORY.talk))
      for (const [k, t] of Object.entries(talk))
        if (typeof t === 'string') expect(t.length, k).toBeLessThanOrEqual(150);
  });
});

describe('the voice', () => {
  const lines = Object.entries(STORY.voice.lines);
  it('every fixed sentence is voiced, read aloud without a formula sign', () => {
    expect(lines.length).toBeGreaterThan(60);
    for (const [id, l] of lines) {
      expect(l.say, id).toBeTruthy();
      expect(l.say, id).not.toMatch(/[$\\{}=<>+×÷−€&_;²^[\]]|TODO|undefined|\d-\d|\bMme\b|\bkg\b|%/);
      expect(l.screen, id).toBeTruthy();
    }
  });
  it('what the console only SHOWS has no line: a question, its how-to, a goal, a button, the rule plate', () => {
    const ids = lines.map(([id]) => id);
    for (const id of [
      'pe-tokenHow',
      'pe-countQ',
      'pe-goalSort',
      'pe-rule',
      'ti-nextBtn',
      'de-divBtn',
      'de-pShareSmall',
    ])
      expect(ids).not.toContain(id);
    expect(ids).toEqual(expect.arrayContaining(['pe-hello', 'ti-cutOk', 'de-divOk', 'rush-copy', 'hook']));
  });
  it('a formula is read the way it is said', () => {
    expect(spoken('la classe $[6\\,;7[$')).toBe('la classe de 6 à 7');
    expect(spoken('$\\dfrac{11}{25} = 0{,}44 = 44\\,\\%$')).toBe('11 sur 25 égale 0,44 égale 44 pour cent');
    expect(spoken('$6 \\leqslant m < 7$')).toBe('6 est inférieur ou égal à m est inférieur à 7');
    expect(spoken('Mme Perrin pèse 8,4 kg en 3e B.')).toBe('Madame Perrin pèse 8,4 kilos en troisième B.');
    expect(spoken('1) Combien ? 2) Calcule.')).toBe('Un: Combien? Deux: Calcule.');
  });
});
