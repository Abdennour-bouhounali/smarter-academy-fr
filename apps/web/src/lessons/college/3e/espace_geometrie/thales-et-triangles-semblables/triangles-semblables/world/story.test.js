// The story of « Le jeu géant »: playable by kit2d, its numbers re-computed by an oracle of its own (sides sorted and
// divided, angles summed to 180, a triangle built by the law of cosines, two circles cut by their own formula), its
// windows in the order of the keys, its words born where the lesson names them, its cards short, its voice clean, no
// pair of its numbers shared with the chapter's other lesson, the bank or the class test.
import { describe, expect, it } from 'vitest';
import { holesOf } from '../../../../../../common/gameworld/kit2d/copy';
import { storyErrors } from '../../../../../../common/gameworld/kit2d/world2d';
import casseeSrc from '../../../../../../common/gameworld/giantGame/places/cassee.js?raw';
import decoupeSrc from '../../../../../../common/gameworld/giantGame/places/decoupe.js?raw';
import tableSrc from '../../../../../../common/gameworld/giantGame/places/table.js?raw';
import { KEYS } from './journey';
import { MODULE_KEYS, TABLETS } from './keys';
import { BROKEN, CUT, HOOK, STORY, TABLE } from './story';
import { spoken } from './voice';
import classTest from '../../../../../../../../../../content/class-tests/3e/triangles-semblables.json';
import {
  linesWithBoth,
  pairLines,
  readBank,
  storiesOf,
} from '../../../../../../common/gameworld/kit/authoring/test/bank';

// ── AN ORACLE OF ITS OWN: nothing of the world's or the lesson's code ──
const GAME = [6, 8, 9];
const near = (x, y, e = 1e-9) => Math.abs(x - y) < e;
const asc = (t) => [...t].sort((a, b) => a - b);
/** The coefficient from the game tile to a tile, or null when its sorted sides do not give three equal quotients. */
const kOf = (t) => {
  const q = asc(t).map((s, i) => s / GAME[i]);
  return near(q[0], q[1], 1e-9) && near(q[1], q[2], 1e-9) ? q[0] : null;
};
/** The angles of a triangle from its sides (law of cosines), in degrees, facing each side. */
const anglesOf = ([a, b, c]) => {
  const at = (x, y, z) => (Math.acos((y * y + z * z - x * x) / (2 * y * z)) * 180) / Math.PI;
  return [at(a, b, c), at(b, c, a), at(c, a, b)];
};
const third = (a, b) => 180 - a - b;
const sameShape = (p, q) => {
  const x = asc([...p, third(...p)]);
  const y = asc([...q, third(...q)]);
  return x.every((v, i) => v === y[i]);
};
const r2 = (x) => Math.round(x * 100) / 100;
const right = (list) => list.filter((c) => c.right).map((c) => c.text.replace(/[  ]/g, ' '));
const place = (id) => STORY.places.find((p) => p.id === id);
/** Every text of a part of the story (a function is called on small plain numbers). */
const textsOf = (part) => {
  const out = [];
  const walk = (v) => {
    if (typeof v === 'string') out.push(v);
    else if (typeof v === 'function') out.push(String(v(12, 34, 5, 6, 7, 'A')));
    else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => k !== 'formula' && walk(x));
  };
  walk(part);
  return out;
};
const plain = (t) => t.replace(/[  ]/g, ' ');

describe('the story', () => {
  it('holds everything a kit2d world needs', () => {
    expect(storyErrors(STORY)).toEqual([]);
  });
  it('three places; two windows in the order of the keys; the third place opens none; the modules 1 to 3', () => {
    expect(STORY.places.map((p) => p.id)).toEqual(['table', 'decoupe', 'cassee']);
    expect(STORY.places.map((p) => p.key ?? null)).toEqual([...KEYS, null]);
    expect(Object.keys(STORY.windows)).toEqual(KEYS);
    expect(STORY.places.map((p) => p.module)).toEqual([1, 2, 3]);
    expect(Object.keys(MODULE_KEYS).map(Number)).toEqual([1, 2, 3]);
    for (const p of STORY.places) expect(p.name.length, p.name).toBeLessThanOrEqual(16);
    expect(place('cassee').set.evidenceKey).toBe(KEYS[0]);
  });
  it('the opening question: 104 cm between the blue and yellow corners is 13 × 8; the longest side 13 × 9 = 117', () => {
    // between B and J: the game's side [JB] = 8
    const k = HOOK.side / 8;
    expect(k).toBe(HOOK.k);
    expect(k * 9).toBe(HOOK.longest);
    expect(STORY.hook.answers.map((a) => a[1])).toEqual(['105 cm', '117 cm', '156 cm']);
    expect(STORY.hook.right).toBe('h117');
    // the wrong ones: + 1 (the same length added) and 104 ÷ 6 × 9 (by the wrong side)
    expect(HOOK.wrong).toEqual([HOOK.side + 9 - 8, (HOOK.side / 6) * 9]);
    expect(holesOf(STORY.hook.problem)).toEqual(['deux angles égaux', '$\\lbrack JB\\rbrack$', '13', '117']);
  });
  it('la table de jeu: ×2 in the outline; A is ×11, C is not, B is ×6,2; the predictions; the travel tile; Capucine', () => {
    expect([12, 16, 18]).toEqual(GAME.map((x) => x * TABLE.tiling));
    expect(kOf(TABLE.A)).toBe(11);
    expect(kOf(TABLE.C)).toBeNull();
    // C: two quotients 12, the third 11
    expect(asc(TABLE.C).map((s, i) => r2(s / GAME[i]))).toEqual([12, 12, 11]);
    expect(kOf(TABLE.B)).toBe(6.2);
    // Gaspard's quotients by position: 99 ÷ 6, 66 ÷ 8, 88 ÷ 9
    expect([99 / 6, 66 / 8, r2(88 / 9)]).toEqual([16.5, 8.25, 9.78]);
    expect(16.5 * 8).toBe(132);
    expect(TABLE.predict.map((t) => kOf(t))).toEqual([4.5, 5.2, null]);
    expect(asc(TABLE.predict[2]).map((s, i) => r2(s / GAME[i]))).toEqual([2.6, 2.6, 2.67]);
    // the travel tile: its longest 4,5, the others 3 and 4 (k = 0,5)
    expect([3, 4, TABLE.travel].map((s, i) => s / GAME[i])).toEqual([0.5, 0.5, 0.5]);
    // Capucine's + 1,5 cm
    expect(TABLE.capucine).toEqual(GAME.map((x) => x + 1.5));
    expect(kOf(TABLE.capucine)).toBeNull();
    expect([1.25 * 8, 1.25 * 9]).toEqual([10, 11.25]);
    // the keyring copy: 4,2 ; 5,6 ; 6,3 → 0,7
    expect(r2(kOf(TABLE.copy))).toBe(0.7);
    const holes = place('table').set.copy.lines.flatMap((l) => holesOf({ lines: [l] }));
    expect(holes).toEqual(['4,2', '6,3', '0,7', '0,7', '0,7', 'égaux', 'la même forme']);
  });
  it('la découpe: 46° and 76° leave 58°; the chipped model 73°; the predictions; the reverse 56°; the copy 61°', () => {
    const [a, b] = CUT.model;
    expect(third(a, b)).toBe(58);
    expect(CUT.bases.map((x) => x / CUT.modelBase)).toEqual([5, 7]);
    expect(third(...CUT.chipped)).toBe(73);
    expect(CUT.predict.map(([p, q]) => [third(p[0], p[1]), third(q[0], q[1])])).toEqual([
      [75, 47],
      [63, 81],
      [67, 60],
      [56, 29],
    ]);
    expect(CUT.predict.map(([p, q]) => sameShape(p.slice(0, 2), q.slice(0, 2)))).toEqual([true, true, false, true]);
    expect(90 - CUT.reverse).toBe(56);
    // the arms never meet from 180 − 34 = 146 on
    expect(180 - CUT.reverse).toBe(146);
    expect(sameShape(CUT.trap[0].slice(0, 2), CUT.trap[1].slice(0, 2))).toBe(false);
    expect([third(...CUT.gaspard[0]), third(...CUT.gaspard[1])]).toEqual([58, 46]);
    expect(sameShape(CUT.gaspard[0], CUT.gaspard[1])).toBe(true);
    const { A, B, D, E } = CUT.copy;
    expect(third(A, B)).toBe(61);
    expect(third(D, E)).toBe(A); // F = 52°: A ↔ F
    const holes = place('decoupe').set.copy.lines.flatMap((l) => holesOf({ lines: [l] }));
    expect(holes).toEqual(['61', 'semblables', 'F']);
    // the apexes of the predictions stand within the plate: the larger height at 4 px per cm stays under 280 px
    for (const pair of CUT.predict)
      for (const [p, q, base] of pair) {
        const h =
          (base * Math.sin((p * Math.PI) / 180) * Math.sin((q * Math.PI) / 180)) / Math.sin(((p + q) * Math.PI) / 180);
        expect(h * 4, `${p} & ${q}`).toBeLessThan(280);
      }
  });
  it('la tuile cassée: 32,4 ↔ [RB], k 5,4, strings 48,6 and 43,2; the border 76,5 ↔ [JR]; the predictions; the copy', () => {
    const { corner, border } = BROKEN;
    expect(corner.ends).toEqual(['B', 'R']);
    const k1 = corner.side / 6;
    expect(r2(k1)).toBe(5.4);
    expect([r2(k1 * 9), r2(k1 * 8)]).toEqual([48.6, 43.2]);
    // the yellow corner: 42,35 cm high, 8,55 cm along from the blue pin (swapped: 23,85)
    const x = (43.2 ** 2 - 48.6 ** 2 + 32.4 ** 2) / (2 * 32.4);
    expect(r2(x)).toBe(8.55);
    expect(r2(Math.sqrt(43.2 ** 2 - x ** 2))).toBe(42.35);
    expect(r2(32.4 - x)).toBe(23.85);
    // his k 5: 5 × 6 = 30; his red 43,2: 43,2 ÷ 9 = 4,8
    expect([5 * 6, r2(43.2 / 9)]).toEqual([30, 4.8]);
    expect(border.ends).toEqual(['J', 'R']);
    const k2 = border.side / 9;
    expect(k2).toBe(8.5);
    expect([k2 * 6, k2 * 8]).toEqual([51, 68]);
    // the predictions: the string asked, from its pin to the lost corner (the side facing the other pin)
    const opposite = { R: 8, J: 6, B: 9 }; // a side by the corner it faces: [JB] faces R…
    const asked = BROKEN.predict.map(({ side, ends, ask }) => {
      const lost = ['J', 'R', 'B'].find((v) => !ends.includes(v));
      const k = side / opposite[lost];
      const other = ends.find((v) => v !== ask);
      return [r2(k), r2(k * opposite[other])];
    });
    expect(asked).toEqual([
      [9.5, 85.5],
      [3.2, 28.8],
      [10.5, 63],
    ]);
    // the reverse: 28 ; 36 ; 44 with 11 → 7 ; 9 (k = 4)
    expect(BROKEN.reverse.giant.map((s) => s / (44 / BROKEN.reverse.small))).toEqual([7, 9, 11]);
    // Gaspard: + 26,4 to 9 and 8; his point 30,9 cm high
    expect([r2(9 + 26.4), r2(8 + 26.4)]).toEqual(BROKEN.gaspard);
    const gx = (34.4 ** 2 - 35.4 ** 2 + 32.4 ** 2) / (2 * 32.4);
    expect(r2(Math.sqrt(34.4 ** 2 - gx ** 2))).toBeCloseTo(30.9, 1);
    // the copy: DF 22,8 ↔ [RB], k 3,8, EF = 3,8 × 9, ED = 3,8 × 8
    const k3 = BROKEN.copy.DF / 6;
    expect(r2(k3)).toBe(3.8);
    expect([r2(k3 * 9), r2(k3 * 8)]).toEqual([34.2, 30.4]);
    const holes = place('cassee').set.copy.lines.flatMap((l) => holesOf({ lines: [l] }));
    expect(holes).toEqual(['semblables', 'B', '$\\lbrack RB\\rbrack$', '3,8', '34,2', '30,4']);
  });
  it('the angles of the game tile are not whole: never written', () => {
    const a = anglesOf(GAME).map((x) => r2(x));
    expect(a).toEqual([40.8, 60.61, 78.58]);
    for (const t of textsOf({ ...STORY, voice: null })) expect(t, t).not.toMatch(/40,8|60,6|78,6/);
  });
  it('the check-up and the last round compute', () => {
    expect(third(31, 72)).toBe(77);
    expect(r2(23 / 5)).toBe(4.6);
    expect(r2(3.7 * 100) / 100).toBe(3.7);
    expect((5 / 8) * 20).toBe(12.5);
    expect(STORY.check.questions.map((q) => q.right)).toEqual(['égaux', '$77^\\circ$', '4,6', '3,7 m', '12,5']);
    expect([r2(8 / 5), r2(11.2 / 7), r2(12.8 / 8)]).toEqual([1.6, 1.6, 1.6]);
    expect(third(37, 88)).toBe(55);
    expect([r2(1.2 * 84), r2(84 + 1.2), r2(84 / 1.2)]).toEqual([100.8, 85.2, 70]);
    expect(r2(0.25 * 46)).toBe(11.5);
    expect(STORY.rush.questions.map((q) => q.right)).toEqual(['1,6', '$55^\\circ$', '$K$', '100,8 cm', '11,5 cm']);
    // the four notebooks
    expect(kOf([3, 5, 6].map((x) => x * 1)) === null).toBe(true);
    expect([10.5 / 3, 17.5 / 5, 21 / 6]).toEqual([3.5, 3.5, 3.5]);
    expect([6 / 4, 7 / 5, 9 / 7].every((q) => near(q, 1.5))).toBe(false);
    expect([third(54, 71), third(55, 71)]).toEqual([55, 54]);
    expect([third(90, 33), third(90, 47)]).toEqual([57, 43]);
  });
  it('no pair of the story’s numbers stands in the chapter’s other story, in the bank or in the class test', () => {
    const tuples = {
      hook: [[104, 117]],
      rush: [[84, 100.8, 85.2, 70]], // the run's buoy « × 1,2 » and its two mistakes
      table: [
        [16.8, 22.4, 25.2], // the bench's first tile (the tiling's outline × 2 writes no length: « 6 + 6 = 2 × 6 »)
        TABLE.A,
        TABLE.C,
        TABLE.B,
        ...TABLE.predict,
        [3, 4, TABLE.travel],
        TABLE.capucine,
        TABLE.copy,
      ],
      decoupe: [
        [...CUT.model, 58, CUT.modelBase],
        CUT.bases,
        [...CUT.chipped, 73],
        ...CUT.predict.flat(),
        [CUT.reverse, 56],
        ...CUT.trap,
        [CUT.copy.A, CUT.copy.B, CUT.copy.D, 61],
      ],
      cassee: [
        [BROKEN.corner.side, 5.4, 48.6, 43.2],
        [BROKEN.border.side, 8.5, 51, 68],
        [57, 9.5, 85.5],
        [25.6, 3.2, 28.8],
        [94.5, 10.5, 63],
        BROKEN.reverse.giant,
        BROKEN.gaspard,
        [BROKEN.copy.DF, 3.8, 34.2, 30.4],
      ],
    };
    // a pair of small whole numbers (under 10) is everywhere: the rule is about numbers of ten and more, or decimals
    const telling = (x) => x >= 10 || !Number.isInteger(x);
    const asText = (x) => String(x).replace('.', ',');
    const others = storiesOf({ exceptId: 'triangles-semblables' });
    expect(others.map((o) => o.file).join(' ')).toContain('thales-configuration-papillon');
    const bank = readBank('triangles-semblables');
    const test = JSON.stringify(classTest, null, 1);
    let checked = 0;
    for (const [where, list] of Object.entries(tuples))
      for (const t of list)
        for (let i = 0; i < t.length; i += 1)
          for (let j = i + 1; j < t.length; j += 1) {
            const [x, y] = [t[i], t[j]];
            if (!telling(x) || !telling(y) || x === y) continue;
            checked += 1;
            const [a, b] = [asText(x), asText(y)];
            expect(
              others.flatMap((o) => pairLines(o.text, a, b).map((l) => `${o.file}: ${l.trim().slice(0, 100)}`)),
              `${where} ${a} ; ${b}: the other story`,
            ).toEqual([]);
            if (bank) expect(linesWithBoth(bank, a, b), `${where} ${a} ; ${b}: the bank`).toEqual([]);
            expect(pairLines(test, a, b), `${where} ${a} ; ${b}: the class test`).toEqual([]);
          }
    expect(checked).toBeGreaterThan(80);
  });
  it('the windows and the tablets compute: 66 ÷ 6 = 88 ÷ 8 = 99 ÷ 9 = 11, 180 − 46 − 76 = 58, the brevet answers', () => {
    expect([66 / 6, 88 / 8, 99 / 9]).toEqual([11, 11, 11]);
    expect(180 - 46 - 76).toBe(58);
    expect(STORY.windows[KEYS[0]].formula).toContain('= 11');
    expect(STORY.windows[KEYS[1]].formula).toContain('58^\\circ');
    expect(TABLETS[KEYS[0]].math[0]).toContain('= 11');
    expect(TABLETS[KEYS[1]].math[0]).toContain('= 58^\\circ');
    expect([4.2 / 6, 5.6 / 8, 6.3 / 9].map(r2)).toEqual([0.7, 0.7, 0.7]);
    expect(STORY.windows[KEYS[0]].lab).toEqual({ kind: 'cotes', first: [16.8, 22.4, 25.2] });
    expect(STORY.windows[KEYS[1]].lab).toEqual({ kind: 'angles', first: [46, 76, 20] });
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
    expect(lists.length).toBeGreaterThanOrEqual(18);
    for (const [name, list] of lists) {
      expect(right(list), name).toHaveLength(1);
      for (const c of list.filter((x) => !x.right)) expect(c.why.length, `${name}: ${c.text}`).toBeGreaterThan(10);
    }
    for (const [name, list] of lists)
      for (const c of list) if (c.family) expect(Object.keys(STORY.families), name).toContain(c.family);
    // every family is met in a reason or named by a place's source (its gesture's miss)
    const met = new Set(lists.flatMap(([, list]) => list.map((c) => c.family)).filter(Boolean));
    const src = tableSrc + decoupeSrc + casseeSrc;
    for (const f of Object.keys(STORY.families)) expect(met.has(f) || src.includes(`'${f}'`), f).toBe(true);
  });
  it('the words of window 1 are said nowhere before it; « deux angles égaux » nowhere before window 2', () => {
    const before1 = [
      STORY.hello,
      STORY.hook.ask,
      STORY.hook.after,
      // the check-up's topics are the NAMES of the lessons it sends to (« Calculer une quatrième proportionnelle »)
      ...textsOf({ ...STORY.check, topics: null }),
      ...textsOf(STORY.talk.table),
      ...textsOf(place('table').set),
    ].filter((t) => !place('table').set.copy.ask.includes(t));
    for (const t of before1)
      expect(t, t).not.toMatch(/semblable|homologue|proportionnel|réduction|coefficient|agrandissement/i);
    const before2 = [...before1, ...textsOf(STORY.talk.decoupe), ...textsOf(place('decoupe').set)].filter(
      (t) => !place('decoupe').set.copy.lines.includes(t) && t !== place('decoupe').set.copy.ask,
    );
    for (const t of before2) expect(t, t).not.toMatch(/angles égaux|deux angles suffisent|sommets? homologues?/i);
  });
  it('every sentence of a place’s talk is used by the place, and the place asks for none that is not written', () => {
    for (const [id, src] of [
      ['table', tableSrc],
      ['decoupe', decoupeSrc],
      ['cassee', casseeSrc],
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
      const out = t.split(/\$[^$]*\$/).join(' ');
      expect(out, t).not.toMatch(/\d\s*[=×÷]\s*\d|\d\s+[-+]\s+\d|\\[a-z]+/);
      expect(t.split('$').length % 2, t).toBe(1);
    }
  });
  it('never the word « faux »', () => {
    expect(/\bfaux\b|\bfausse\b/i.test(JSON.stringify({ ...STORY, voice: null }))).toBe(false);
  });
  it('a card is four lines at most: ≤ 150 characters, and a formula of Zéro’s card is short and has one « = »', () => {
    for (const talk of Object.values(STORY.talk))
      for (const [k, v] of Object.entries(talk)) {
        const t = typeof v === 'function' ? String(v(84, 12, 5, 6, 'A', 7)) : v;
        expect(t.length, k).toBeLessThanOrEqual(150);
        if (/Q$/.test(k)) continue;
        for (const [, f] of t.matchAll(/\$([^$]*)\$/g)) {
          const shown = f
            .replace(/\\times|\\div|\\approx/g, '×')
            .replace(/\\leftrightarrow/g, '↔')
            .replace(/\^\\circ/g, '°')
            .replace(/\\,/g, '')
            .replace(/\s+/g, ' ')
            .replace(/[{}]/g, '');
          expect((f.match(/=/g) ?? []).length, `${k}: ${f}`).toBeLessThanOrEqual(1);
          expect(shown.length, `${k}: ${f}`).toBeLessThanOrEqual(18);
        }
      }
  });
  it('French typography: a no-break space before « : », « ? », « ! » outside the formulas', () => {
    for (const t of textsOf({ ...STORY, voice: null })) {
      const out = t.split(/\$[^$]*\$/).join(' ');
      expect(out, t).not.toMatch(/ [:?!;]/);
    }
  });
  it('no line of a copy prints the answer of another of its holes', () => {
    for (const p of STORY.places) {
      const lines = p.set.copy.lines;
      const holes = lines.map((l) => holesOf({ lines: [l] }).filter((h) => /\d/.test(h)));
      lines.forEach((l, i) => {
        const shown = plain(l.replace(/\[\[[^\]]+\]\]/g, ' '));
        for (const [j, hs] of holes.entries())
          if (j !== i)
            for (const h of hs)
              expect(` ${shown} `, `${p.id} line ${i + 1}: ${h}`).not.toMatch(new RegExp(`[^\\d,]${h}[^\\d,]`));
      });
    }
  });
});

describe('the voice', () => {
  const vl = Object.entries(STORY.voice.lines);
  it('every fixed sentence is voiced, read aloud without a formula sign, at most 150 characters on screen', () => {
    expect(vl.length).toBeGreaterThan(80);
    for (const [id, l] of vl) {
      expect(l.say, id).toBeTruthy();
      expect(l.say, id).not.toMatch(/[$\\{}=<>+×÷−€&_;²^[\]§]|TODO|undefined|\d-\d|\bM\.\s|\bMme\s|%/);
      expect(l.screen, id).toBeTruthy();
    }
    for (const [id, l] of vl.filter(([i]) => /^(ta|de|ca)-/.test(i)))
      expect(l.screen.length, id).toBeLessThanOrEqual(150);
  });
  it('what the console only SHOWS has no line: a question, its how-to, a goal, a button, a label', () => {
    const ids = vl.map(([id]) => id);
    for (const id of [
      'ta-tilesHow',
      'ta-dire1Q',
      'ta-goalTiles',
      'ta-layBtn',
      'de-armLabel',
      'ca-pullBtn',
      'ta-eyeYes',
    ])
      expect(ids).not.toContain(id);
    expect(ids).toEqual(
      expect.arrayContaining([
        'ta-hello',
        'ta-okA',
        'ta-travelMiss',
        'de-filledDisc',
        'de-trapOk',
        'ca-swapped',
        'ca-predOff',
        'rush-copy',
        'hook',
        'win-angles-egaux-trap',
      ]),
    );
  });
  it('a formula is read the way it is said: fractions, angles, segments, names of points', () => {
    expect(spoken('$\\dfrac{66}{6} = 11$')).toBe('66 sur 6 est égal à 11');
    expect(spoken('$\\widehat{C} = 61^\\circ$')).toBe('l’angle C est égal à 61 degrés');
    expect(spoken('$[MN]$ est homologue de $\\lbrack JB\\rbrack$.')).toBe(
      'le segment M N est homologue du segment J B.',
    );
    expect(spoken('La tuile $JRB$ et Mme Aubry.')).toBe('La tuile J R B et Madame Aubry.');
    expect(spoken('$16{,}5 \\times 8 = 132$')).toBe('16,5 fois 8 est égal à 132');
    expect(spoken('Un angle de 46° et M. Tessier !')).toBe('Un angle de 46 degrés et Monsieur Tessier!');
  });
});
