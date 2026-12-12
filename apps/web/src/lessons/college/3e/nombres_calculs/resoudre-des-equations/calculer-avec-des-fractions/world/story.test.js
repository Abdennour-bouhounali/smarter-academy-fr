// The story of « Une journée sur l’île »: playable by kit2d, its numbers re-computed by an oracle of its own (rationals
// by their own gcd, a card read by its own recursive parser), its windows in the order of the keys, its sentences used
// by their places, its cards short, its voice clean, no pair of fractions shared with the bank or a story of the chapter.
import { describe, expect, it } from 'vitest';
import { holesOf } from '../../../../../../common/gameworld/kit2d/copy';
import { storyErrors } from '../../../../../../common/gameworld/kit2d/world2d';
import { runCard } from '../../../../../../common/gameworld/islandDay/field';
import { benchOf, planchePlays, pontShares, tideOf } from '../../../../../../common/gameworld/islandDay/labs';
import chausseeSrc from '../../../../../../common/gameworld/islandDay/places/chaussee.js?raw';
import plancheSrc from '../../../../../../common/gameworld/islandDay/places/planche.js?raw';
import pontSrc from '../../../../../../common/gameworld/islandDay/places/pont.js?raw';
import commonSrc from '../../../../../../common/gameworld/islandDay/places/common.js?raw';
import { BREAD, DECK, HOOK, K, STORY, TIDE } from './story';
import { fractionSaid, spoken } from './voice';
import {
  alone,
  linesWithBoth,
  pairLines,
  readBank,
  storiesOf,
} from '../../../../../../common/gameworld/kit/authoring/test/bank';

// ── AN ORACLE OF ITS OWN: nothing of the world's or the lesson's code ──
const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b));
/** A rational [n, d], d > 0, irreducible. */
const q = (n, d = 1) => {
  const s = d < 0 ? -1 : 1;
  const g = gcd(n, d) || 1;
  return [(s * n) / g, (s * d) / g];
};
const plus = (a, b) => q(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const minus = (a, b) => q(a[0] * b[1] - b[0] * a[1], a[1] * b[1]);
const times = (a, b) => q(a[0] * b[0], a[1] * b[1]);
const over = (a, b) => q(a[0] * b[1], a[1] * b[0]);
const same = (a, b) => a[0] * b[1] === b[0] * a[1];
const norm = (f) => q(f[0], f[1]);
/** A card read by a recursive parser of its own: expr = term (± term)*, term = factor (×÷ factor)*, factor = n | (expr). */
function oracleCard(tokens) {
  let k = 0;
  const factor = () => {
    const t = tokens[k];
    k += 1;
    if (t === '(') {
      const v = expr();
      k += 1; // ')'
      return v;
    }
    return norm(t);
  };
  const term = () => {
    let v = factor();
    while (tokens[k] === '×' || tokens[k] === '÷') {
      const op = tokens[k];
      k += 1;
      v = op === '×' ? times(v, factor()) : over(v, factor());
    }
    return v;
  };
  function expr() {
    let v = term();
    while (tokens[k] === '+' || tokens[k] === '−') {
      const op = tokens[k];
      k += 1;
      v = op === '+' ? plus(v, term()) : minus(v, term());
    }
    return v;
  }
  const v = expr();
  expect(k).toBe(tokens.length);
  return v;
}
/** A card computed from LEFT TO RIGHT, the mistake of the lesson (brackets kept). */
const leftToRight = (tokens) => {
  const flat = tokens;
  let v = norm(flat[0]);
  for (let i = 1; i < flat.length; i += 2) {
    const b = norm(flat[i + 1]);
    v = { '+': plus, '−': minus, '×': times, '÷': over }[flat[i]](v, b);
  }
  return v;
};
const right = (list) => list.filter((c) => c.right).map((c) => c.text);
const place = (id) => STORY.places.find((p) => p.id === id);
const tex = ([n, d]) => (d === 1 ? String(n) : `${n < 0 ? '-' : ''}\\tfrac{${Math.abs(n)}}{${d}}`);
/** Every text of a part of the story. */
const textsOf = (part) => {
  const out = [];
  const walk = (v) => {
    if (typeof v === 'string') out.push(v);
    else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => k !== 'formula' && walk(x));
  };
  walk(part);
  return out;
};
const holes = (copy) => holesOf(copy);

/** The story's calculations, written as the bank would (absolute values): [a, b, result]. */
const calculations = [
  ['5/6', '2/3', '3/2'],
  ['5/3', '3/4', '11/12'],
  ['6/5', '5/6', '1'],
  ['5/2', '5/8', '4'],
  ['9/8', '2/3', '3/4'],
  ['3/8', '3/4', '9/8'],
  ['11/6', '1/4', '19/12'],
  ['9/4', '3/8', '6'],
  ['1/3', '2/3', '1/2'],
  ['4/5', '3/4', '3/5'],
  ['19/6', '1/4', '35/12'],
  ['35/12', '5/12', '7'],
  ['1/3', '2/5', '4/15'],
  ['1/4', '2/5', '3/10'],
  ['1/4', '1/6', '5/8'],
  ['1/2', '3/4', '1/8'],
  ['3/8', '1/5', '1/2'],
  ['1/6', '3/5', '1/3'],
  ['1/5', '3/4', '3/5'],
  ['3/5', '3/8', '3/20'],
  ['5/4', '2/3', '1/4'],
  ['5/6', '7/6', '1/3'],
  ['7/8', '7/6', '1/4'],
  ['5/3', '3/4', '2/3'],
  ['7/6', '3/4', '5/6'],
  ['5/8', '3/8', '1/8'],
  ['1/6', '5/6', '1/3'],
  ['2/3', '5/6', '1/3'],
  ['7/4', '5/6', '1/2'],
  ['1/5', '1/4', '3/5'],
];

describe('the story', () => {
  it('holds everything a kit2d world needs', () => {
    expect(storyErrors(STORY)).toEqual([]);
  });
  it('three places, three windows in the order of the keys, the modules 1 to 3', () => {
    expect(STORY.places.map((p) => p.id)).toEqual(['planche', 'pont', 'chaussee']);
    expect(STORY.places.map((p) => p.key)).toEqual([K.operation, K.reste, K.priorites]);
    expect(Object.keys(STORY.windows)).toEqual([K.operation, K.reste, K.priorites]);
    expect(STORY.places.map((p) => p.module)).toEqual([1, 2, 3]);
    for (const p of STORY.places) expect(p.name.length, p.name).toBeLessThanOrEqual(14);
  });
  it('the opening question: 1/5, then 1/4 of what is left — 3/5 remain, more than the 1/2 of the way back', () => {
    const left = minus(q(1), HOOK.video);
    const gps = times(HOOK.gps, left);
    const rest = minus(left, gps);
    expect([left, gps, rest]).toEqual([q(4, 5), q(1, 5), q(3, 5)]);
    expect(rest[0] * HOOK.back[1] > HOOK.back[0] * rest[1]).toBe(true);
    const answers = Object.fromEntries(STORY.hook.answers);
    expect(answers[STORY.hook.right]).toBe('$\\tfrac{3}{5}$');
    // the two other answers are the lesson's two mistakes: 1/4 of the whole, and the two fractions added
    expect(minus(minus(q(1), HOOK.video), HOOK.gps)).toEqual(q(11, 20));
    expect(answers.no).toBe('$\\tfrac{11}{20}$');
    expect(plus(HOOK.video, HOOK.gps)).toEqual(q(9, 20)); // what is USED, when the fractions are added
    expect(answers.unsure).toBe('$\\tfrac{9}{20}$');
    // the problem's copy: 4/5, 1/5, the bracket, 3/5, « plus » and « tiendra »
    expect(holes(STORY.hook.problem)).toEqual(['4', '5', '1', '5', 'la parenthèse', '3', '5', 'plus', 'tiendra']);
  });
  it('la planche: each order’s tool gives the oracle’s value; every wrong tool gives a value of its own', () => {
    const ops = { pince: plus, couteau: minus, peigne: (a, b) => times(b, a), gabarit: over };
    const expected = [q(3, 2), q(11, 12), q(1), q(4)];
    BREAD.orders.forEach((o, i) => {
      expect(ops[o.kind](o.a, o.b), o.kind).toEqual(expected[i]);
      expect(planchePlays(o.kind, o.a, o.b).value).toEqual(expected[i]);
      // every tool plays something positive on these orders, and never the order's value
      for (const t of Object.keys(ops)) {
        const v = ops[t](o.a, o.b);
        expect(v[0] > 0, `${o.kind}/${t}`).toBe(true);
        if (t !== o.kind) expect(same(v, expected[i]), `${o.kind}/${t}`).toBe(false);
      }
    });
    expect(BREAD.predict.map((o) => ops[o.kind](o.a, o.b))).toEqual([q(3, 4), q(9, 8), q(19, 12), q(6)]);
    // every length on the board fits the ruler (3 1/2 baguettes)
    for (const o of [...BREAD.orders, ...BREAD.predict])
      for (const t of Object.keys(ops)) {
        const v = ops[t](o.a, o.b);
        expect(v[0] / v[1], `${o.kind}/${t}`).toBeLessThanOrEqual(t === 'gabarit' ? 24 : 3.5);
      }
    expect(over(BREAD.reverse.a, q(BREAD.reverse.parts))).toEqual(q(3, 8));
    expect(over(BREAD.trap.is, BREAD.trap.part)).toEqual(q(1, 2));
    expect(times(BREAD.trap.part, q(1, 2))).toEqual(BREAD.trap.is);
    expect(plus(BREAD.theo.b, BREAD.theo.a)).toEqual(BREAD.theo.wrote);
    expect(times(BREAD.theo.b, BREAD.theo.a)).toEqual(q(3, 5));
    // the copy: 19/6 − 1/4 = 35/12; 35/12 ÷ 5/12 = 7
    const left = minus(BREAD.copy.left, BREAD.copy.crew);
    expect([left, over(left, BREAD.copy.sandwich)]).toEqual([q(35, 12), q(7)]);
    expect(holes(place('planche').set.copy)).toEqual(['soustrait', '35', 'divise', '7']);
  });
  it('le pont: 1/3 then 2/5 of what is left — 4/15 of the deck, 2/5 free; 560 m²; the predictions; Théo; the copy', () => {
    const shares = (first, then) => {
      const left = minus(q(1), first);
      const campers = times(then, left);
      return { left, campers, free: minus(left, campers) };
    };
    const [f1, t1] = DECK.first;
    expect(shares(f1, t1)).toEqual({ left: q(2, 3), campers: q(4, 15), free: q(2, 5) });
    expect(pontShares(f1, t1)).toEqual(shares(f1, t1));
    // 11/15: the two fractions added
    expect(plus(f1, t1)).toEqual(q(11, 15));
    const { total, first, then } = DECK.area;
    const cars = (total * first[0]) / first[1];
    expect([cars, total - cars, ((total - cars) * then[0]) / then[1], (total * then[0]) / then[1]]).toEqual([
      140, 420, 168, 224,
    ]);
    expect(420 - 168).toBe(252);
    expect(shares(first, then).campers).toEqual(q(3, 10));
    expect(q(168, 420)).toEqual(then);
    expect(DECK.predict.map(([a, b]) => shares(a, b).free)).toEqual([q(5, 8), q(1, 8), q(1, 2), q(1, 3)]);
    expect(shares(...DECK.trap).free).toEqual(q(1, 4));
    const [ta, tb] = DECK.theo;
    expect(plus(ta, tb)).toEqual(q(19, 20));
    expect(shares(ta, tb)).toEqual({ left: q(4, 5), campers: q(3, 5), free: q(1, 5) });
    const c = DECK.copy;
    const cars2 = (c.total * c.first[0]) / c.first[1];
    const campers2 = times(c.then, minus(q(1), c.first));
    expect([cars2, minus(q(1), c.first), campers2]).toEqual([384, q(2, 5), q(3, 20)]);
    expect(c.total - cars2 - (c.total * campers2[0]) / campers2[1]).toBe(160);
    expect(holes(place('pont').set.copy)).toEqual(['384', '2', '3', '20', '160']);
  });
  it('la chaussée: every card computed by the priorities, and what left to right would give', () => {
    expect(oracleCard(TIDE.first)).toEqual(q(-1, 4));
    expect(leftToRight(TIDE.first)).toEqual(q(-7, 8)); // the sea goes DOWN while it rises
    expect(plus(TIDE.first[0], TIDE.first[2])).toEqual(q(-7, 12));
    expect(oracleCard(TIDE.range)).toEqual(q(-1, 3));
    expect(minus(TIDE.range[3], TIDE.range[5])).toEqual(q(2)); // the range
    expect(minus(TIDE.range[3], q(5, 6))).toEqual(q(1, 3)); // the minus sign lost
    expect(oracleCard(TIDE.hour)).toEqual(q(1, 4));
    expect(over(TIDE.hour[2], TIDE.hour[4])).toEqual(q(3, 4));
    expect(TIDE.predict.map(oracleCard)).toEqual([q(-2, 3), q(-5, 6), q(-1, 8), q(1, 3)]);
    const { card, goal } = TIDE.brackets;
    expect(oracleCard(card)).toEqual(q(13, 24));
    expect(oracleCard(['(', ...card.slice(0, 5), ')', ...card.slice(5)])).toEqual(q(7, 24));
    expect(oracleCard([card[0], card[1], '(', card[2], card[3], card[4], ')', card[5], card[6]])).toEqual(goal);
    expect(oracleCard(TIDE.trap)).toEqual(q(1, 6));
    expect(oracleCard(TIDE.theo.card)).toEqual(q(-1, 3));
    expect(times(plus(TIDE.theo.card[0], TIDE.theo.card[2]), TIDE.theo.card[4])).toEqual(TIDE.theo.wrote);
    // the world's own runner agrees with the oracle on every card
    for (const t of [TIDE.first, TIDE.range, TIDE.hour, ...TIDE.predict, TIDE.brackets.card, TIDE.trap, TIDE.theo.card])
      expect(runCard(t).value).toEqual(oracleCard(t));
    // the copy: 3/2 h, a rise of 5/4 m, the sea at −1/2: under the road
    const rise = times(TIDE.copy.rise, TIDE.copy.hours);
    expect([rise, plus(TIDE.copy.at, rise)]).toEqual([q(5, 4), q(-1, 2)]);
    expect(holes(place('chaussee').set.copy)).toEqual(['3', 'le produit', '5', '-2', '-1', '2', 'sous', 'peut']);
  });
  it('the check-up and the last round compute', () => {
    expect([
      plus(q(1, 2), q(1, 4)),
      times(q(2, 3), q(3, 5)),
      q(18, 24),
      over(q(3, 4), q(1, 2)),
      plus(q(-1, 3), q(1, 2)),
    ]).toEqual([q(3, 4), q(2, 5), q(3, 4), q(3, 2), q(1, 6)]);
    expect(3 + 4 * 5).toBe(23);
    expect([minus(q(3, 4), q(1, 3)), times(q(3, 4), q(4, 9)), minus(q(3, 4), times(q(2, 3), q(3, 4)))]).toEqual([
      q(5, 12),
      q(1, 3),
      q(1, 4),
    ]);
    expect(plus(q(-1, 3), times(q(3, 4), q(2, 3)))).toEqual(q(1, 6));
    expect(over(q(3), q(3, 8))).toEqual(q(8));
    expect(right(STORY.rush.sort.flatMap((s) => s.choices))).toEqual([
      'Une somme',
      'Un produit',
      'Un quotient',
      'Une différence',
    ]);
  });
  it('the windows compute: their formulas, their examples', () => {
    expect(times(q(5, 6), q(6, 5))).toEqual(q(1));
    expect(times(q(2, 7), q(7, 4))).toEqual(q(1, 2));
    expect(times(q(2, 3), minus(q(1), q(1, 4)))).toEqual(q(1, 2));
    expect(plus(q(-5, 4), times(q(2, 3), q(3, 2)))).toEqual(q(-1, 4));
    expect(plus(q(-3, 4), over(q(5, 6), q(2, 3)))).toEqual(q(1, 2));
    expect(oracleCard(['(', [-1, 2], '+', [3, 4], ')', '×', [2, 3]])).toEqual(q(1, 6));
  });
  it('the benches compute with the oracle, and their challenges are never won at opening', () => {
    for (const lab of Object.values(STORY.windows).map((w) => w.lab)) {
      const b = benchOf(lab);
      expect(b.kind).toBe(lab.kind);
      for (const quest of b.quests) expect(quest.ok(b.first), `${lab.kind}: ${quest.ask}`).toBe(false);
      expect(b.cases.length).toBeGreaterThanOrEqual(2);
    }
    expect(tideOf(q(-5, 4), q(2, 3), q(3, 2))).toEqual(q(-1, 4));
    expect(tideOf(q(-5, 4), q(2, 3), q(3, 2), 'left')).toEqual(times(plus(q(-5, 4), q(2, 3)), q(3, 2)));
  });
  it('every question has ONE right answer and two wrong ones, each with its reason', () => {
    for (const qu of [...STORY.check.questions, ...STORY.rush.questions]) {
      expect(qu.wrong, qu.q).toHaveLength(2);
      for (const [t, why] of qu.wrong) {
        expect(t, qu.q).not.toBe(qu.right);
        expect(why.length, qu.q).toBeGreaterThan(10);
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
    expect(lists.length).toBeGreaterThanOrEqual(10);
    for (const [name, list] of lists) {
      expect(right(list), name).toHaveLength(1);
      for (const c of list.filter((x) => !x.right)) expect(c.why.length, `${name}: ${c.text}`).toBeGreaterThan(10);
      for (const c of list) if (c.family) expect(Object.keys(STORY.families), name).toContain(c.family);
    }
    // every family is met in a list, or named by a place's source
    const met = new Set(lists.flatMap(([, list]) => list.map((c) => c.family)).filter(Boolean));
    const src = plancheSrc + pontSrc + chausseeSrc + commonSrc;
    for (const f of Object.keys(STORY.families)) expect(met.has(f) || src.includes(`'${f}'`), f).toBe(true);
  });
  it('every sentence of a place’s talk is used by the place, and the place asks for none that is not written', () => {
    for (const [id, src] of [
      ['planche', plancheSrc],
      ['pont', pontSrc],
      ['chaussee', chausseeSrc],
    ]) {
      // a sentence chosen by name in a table (« WRONG1 », « OK ») counts as used: its name is quoted in the source
      const used = new Set([
        ...[...src.matchAll(/\bT\.([A-Za-z0-9]+)/g)].map((m) => m[1]),
        ...[...src.matchAll(/'([A-Za-z0-9]+)'/g)].map((m) => m[1]),
      ]);
      const written = Object.keys(STORY.talk[id]);
      expect(
        written.filter((k) => !used.has(k)),
        `${id}: written, never said`,
      ).toEqual([]);
      expect(
        [...src.matchAll(/\bT\.([A-Za-z0-9]+)/g)].map((m) => m[1]).filter((k) => !written.includes(k)),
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
  it('a card is four lines at most: ≤ 150 characters, and a formula of Zéro’s card has one « = » at most', () => {
    for (const talk of Object.values(STORY.talk))
      for (const [k, v] of Object.entries(talk)) {
        expect(v.length, k).toBeLessThanOrEqual(150);
        if (/Q$/.test(k)) continue;
        for (const [, f] of v.matchAll(/\$([^$]*)\$/g))
          expect((f.match(/=/g) ?? []).length, `${k}: ${f}`).toBeLessThanOrEqual(1);
      }
  });
  it('French typography: a no-break space before « : », « ? », « ! » outside the formulas', () => {
    for (const t of textsOf({ ...STORY, voice: null })) {
      const plain = t.split(/\$[^$]*\$/).join(' ');
      expect(plain, t).not.toMatch(/ [:?!;]/);
    }
  });
  it('a copy line never prints the answer of one of its holes', () => {
    const copies = [STORY.hook.problem, ...STORY.places.map((p) => p.set.copy)];
    for (const c of copies)
      for (const l of c.lines) {
        const shown = l.replace(/\[\[[^\]]*\]\]/g, ' ');
        for (const h of holesOf({ lines: [l] })) {
          const a = String(h);
          if (!/^-?\d+$/.test(a) || Math.abs(Number(a)) < 10) continue;
          expect(shown, l).not.toMatch(new RegExp(`(?<![0-9])${a}(?![0-9])`));
        }
      }
  });
  it('no pair of fractions of the story stands on a line of another story of the chapter', () => {
    const pairs = calculations.map(([x, y]) => [x, y]);
    const others = storiesOf({ unitOf: 'calculer-avec-des-fractions', exceptId: 'calculer-avec-des-fractions' });
    expect(others.length).toBeGreaterThanOrEqual(3);
    const met = [];
    for (const [x, y] of pairs)
      for (const o of others)
        for (const l of pairLines(o.text, x, y)) met.push(`${x} ; ${y}: ${o.file}: ${l.trim().slice(0, 90)}`);
    expect(met).toEqual([]);
  });
  // The bank's sheets use the same small fractions (1/2, 2/3, 1/4 …) everywhere: a PAIR of them meets it on 46 lines
  // (read 2026-12-11), which no choice of small fractions avoids. What must never be the bank's is a CALCULATION of the
  // story: its two numbers and its result on one line.
  it('no calculation of the story (its two fractions and its result) stands on a line of the bank', () => {
    const bank = readBank('calculer-avec-des-fractions');
    const met = [];
    for (const [x, y, r] of calculations)
      for (const l of linesWithBoth(bank, x, y))
        if (alone(r).test(String(l))) met.push(`${x} ; ${y} → ${r}: ${String(l).slice(0, 90)}`);
    expect(met).toEqual([]);
  });
  it('the card formulas the tests compute are the ones the copy and the windows write', () => {
    expect(STORY.windows[K.priorites].formula).toContain(`${tex([-5, 4])} + ${tex([2, 3])}`);
    expect(STORY.windows[K.operation].lab.kind).toBe('planche');
  });
});

describe('the voice', () => {
  const vl = Object.entries(STORY.voice.lines);
  it('every fixed sentence is voiced, read aloud without a formula sign, at most 150 characters on screen', () => {
    expect(vl.length).toBeGreaterThan(80);
    for (const [id, l] of vl) {
      expect(l.say, id).toBeTruthy();
      expect(l.say, id).not.toMatch(/[$\\{}=<>+×÷−€&_;²^[\]§]|TODO|undefined|\d-\d|\bM\.\s|%/);
      expect(l.screen, id).toBeTruthy();
    }
    for (const [id, l] of vl.filter(([i]) => /^(pl|po|ch)-/.test(i)))
      expect(l.screen.length, id).toBeLessThanOrEqual(150);
  });
  it('what the console only SHOWS has no line: a question, its how-to, a goal, a button, a label', () => {
    const ids = vl.map(([id]) => id);
    for (const id of [
      'pl-toolHow',
      'pl-dire1Q',
      'pl-goalOrders',
      'po-lanesLabel',
      'po-loadBtn',
      'ch-fuseQ',
      'ch-nextBtn',
    ])
      expect(ids).not.toContain(id);
    expect(ids).toEqual(
      expect.arrayContaining([
        'pl-hello',
        'po-named2',
        'ch-orderDown',
        'typing-sign',
        'rush-copy',
        'hook',
        'win-priorites-trap',
      ]),
    );
  });
  it('a fraction is read as a pupil says it', () => {
    expect([
      fractionSaid(1, 2),
      fractionSaid(5, 6),
      fractionSaid(1, 3),
      fractionSaid(3, 4),
      fractionSaid(42, 56),
    ]).toEqual(['un demi', '5 sixièmes', 'un tiers', '3 quarts', '42 sur 56']);
    expect(spoken('$-\\tfrac{7}{4}$')).toMatch(/^moins 7 quarts$/);
    expect(spoken('$\\tfrac{7}{6} - (-\\tfrac{5}{6})$')).toMatch(/7 sixièmes moins .*moins 5 sixièmes/);
    expect(spoken('M. Kerbrat coupe.')).toBe('Monsieur Kerbrat coupe.');
    // a unit after a fraction said in words, and « les … de » said whole (heard « les deux » once, 2026-12-12)
    expect(spoken('La mer finit à $-\\tfrac{1}{3}$ m.')).toBe('La mer finit à moins un tiers de mètre.');
    expect(spoken('« les … de » un produit')).toBe('les quelque chose de un produit');
    expect(spoken('dans $\\tfrac{3}{2}$ h, à $-\\tfrac{1}{2}$ m, $\\tfrac{1}{2}$ kg')).toBe(
      'dans 3 demis d’heure, à moins un demi-mètre, un demi-kilo',
    );
  });
});
