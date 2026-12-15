// The story of « La récolte du rucher »: playable by kit2d, its numbers re-computed by an oracle of its own, its windows
// in the order of the keys, its words born where the lesson names them, its cards short, its voice clean.
import { describe, expect, it } from 'vitest';
import { holesOf } from '../../../../../../common/gameworld/kit2d/copy';
import { storyErrors } from '../../../../../../common/gameworld/kit2d/world2d';
import { LAB_RANGE, labLines } from '../../../../../../common/gameworld/honeyHarvest/labs';
import atelierSrc from '../../../../../../common/gameworld/honeyHarvest/places/atelier.js?raw';
import bureauSrc from '../../../../../../common/gameworld/honeyHarvest/places/bureau.js?raw';
import etalSrc from '../../../../../../common/gameworld/honeyHarvest/places/etal.js?raw';
import etiquettesSrc from '../../../../../../common/gameworld/honeyHarvest/places/etiquettes.js?raw';
import { KEYS } from './journey';
import {
  ATELIER_PREDICT,
  BIG_LABELS,
  CARTON,
  COLLINE,
  ETAL,
  ETAL_PREDICT,
  INES,
  LOTS,
  MOULIN,
  PILE,
  POWERS_PREDICT,
  PROGRAM_N,
  SACHA_SHEET,
  SHEET_N,
  SHEET_PREDICT,
  STORY,
  TRAYS,
} from './story';
import { spoken, spokenLines } from './voice';
import CLASS_TEST from '../../../../../../../../../../content/class-tests/3e/decomposer-en-facteurs-premiers.json';

// ── AN ORACLE OF ITS OWN: trial division by every whole number from 2, nothing of the world's or the lesson's code ──
const factors = (n) => {
  const out = [];
  let m = n;
  for (let d = 2; m > 1; d += 1)
    while (m % d === 0) {
      out.push(d);
      m /= d;
    }
  return out;
};
const prime = (n) => n > 1 && factors(n).length === 1;
/** The last prime to try before saying n is prime: the largest prime p with p × p ⩽ n. */
const lastTry = (n) => {
  let last = null;
  for (let p = 2; p * p <= n; p += 1) if (prime(p)) last = p;
  return last;
};
const product = (xs) => xs.reduce((a, b) => a * b, 1);
/** The whole numbers a text writes (« 1\\,400 », « 1 400 » with any space: one number; « 76,684 » is none). */
const numbersIn = (t) =>
  (
    t
      .replace(/\d+,\d+/g, ' ')
      .replace(/(\d)(?:\\,|\{\\,\}|[\u202f\u00a0 ])(\d{3})(?!\d)/g, '$1$2')
      .match(/\d+/g) ?? []
  ).map(Number);
/** What the student is ASKED in the bank and in the class test: the statements, the choices — never the solutions. */
const BANK = Object.values(
  import.meta.glob('../../../../../../../../../../content/practice/3e/decomposer-en-facteurs-premiers/**/*.json', {
    eager: true,
    import: 'default',
  }),
);
const askedInBank = new Set(
  BANK.flatMap((x) => [x.statement, ...x.questions.map((q) => [q.lead, q.statement])]).flatMap((v) =>
    numbersIn(JSON.stringify(v ?? '').replace(/\\\\/g, '\\')),
  ),
);
const askedInClass = new Set(
  [...CLASS_TEST.start, ...CLASS_TEST.end, ...CLASS_TEST.pool].flatMap((q) =>
    // (a choice that is a product only re-writes the number of its question)
    [q.text, ...(q.options ?? []).filter((o) => !o.includes('\\times')), String(q.answer)].flatMap(numbersIn),
  ),
);
const isSquare = (n) => Number.isInteger(Math.sqrt(n));
const right = (list) => list.filter((c) => c.right).map((c) => c.text);
const place = (id) => STORY.places.find((p) => p.id === id);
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
/** The talk of a place up to (not including) one of its keys, in the order it is written. */
const talkBefore = (id, key) => {
  const entries = Object.entries(STORY.talk[id]);
  return Object.fromEntries(
    entries.slice(
      0,
      entries.findIndex(([k]) => k === key),
    ),
  );
};

describe('the story', () => {
  it('holds everything a kit2d world needs', () => {
    expect(storyErrors(STORY)).toEqual([]);
  });
  it('four places, four windows in the order of the keys, the modules 1 to 4', () => {
    expect(STORY.places.map((p) => p.id)).toEqual(['atelier', 'etiquettes', 'etal', 'bureau']);
    expect(STORY.places.map((p) => p.key)).toEqual(KEYS);
    expect(Object.keys(STORY.windows)).toEqual(KEYS);
    expect(STORY.places.map((p) => p.module)).toEqual([1, 2, 3, 4]);
    for (const p of STORY.places) expect(p.name.length, p.name).toBeLessThanOrEqual(14);
  });
  it('the opening question: 3 136 = 2⁶ × 7² = 56² is a full square, 3 150 = 2 × 3² × 5² × 7 is not', () => {
    expect(factors(COLLINE)).toEqual([2, 2, 2, 2, 2, 2, 7, 7]);
    expect(factors(MOULIN)).toEqual([2, 3, 3, 5, 5, 7]);
    expect([isSquare(COLLINE), isSquare(MOULIN)]).toEqual([true, false]);
    expect(2 * 2 * 2 * 7).toBe(56);
    expect(56 * 56).toBe(COLLINE);
    expect(STORY.hook.right).toBe('colline');
    expect(STORY.hook.proved).toBe('$3\\,136 = 56 \\times 56$');
    expect(STORY.hook.lots.map((l) => l.pots)).toEqual([MOULIN, COLLINE]);
    // the copy prints the Moulin's decomposition: it must be its own
    expect(STORY.hook.problem.ask).toContain('$3\\,150 = 2 \\times 3^2 \\times 5^2 \\times 7$');
    expect(2 * 3 ** 2 * 5 ** 2 * 7).toBe(MOULIN);
    expect(holesOf(STORY.hook.problem)).toEqual(['6', '2', '56', '56', 'seuls', 'la Colline']);
  });
  it('l’atelier: 60, 84 and 495 shared down to one pot; the predictions start with 7, 5, 11, 7; Inès finds the same', () => {
    const S = place('atelier').set;
    expect(factors(LOTS.free)).toEqual([2, 2, 3, 5]);
    expect(factors(LOTS.order)).toEqual([2, 2, 3, 7]);
    expect(factors(LOTS.big)).toEqual([3, 3, 5, 11]);
    expect(LOTS.big % 2).toBe(1); // « le 2 laissait un pot »
    expect(STORY.talk.atelier.bigOk).toContain('un pot');
    expect(STORY.talk.atelier.big).toContain(String(LOTS.big));
    // a lot shared down to one pot meets only separators of the shelf (2, 3, 5, 7, 11, 13); a prediction is played only
    // to its first separator that works (85 = 5 × 17, 329 = 7 × 47: the 17 and the 47 are never needed)
    const shelf = [2, 3, 5, 7, 11, 13];
    for (const k of [LOTS.free, LOTS.order, LOTS.big]) for (const p of factors(k)) expect(shelf, `${k}`).toContain(p);
    for (const k of ATELIER_PREDICT) expect(shelf, `${k}`).toContain(factors(k)[0]);
    // the predictions: odd lots (2 never works first), not prime, and the first separator is never the last
    expect(ATELIER_PREDICT.map((k) => factors(k)[0])).toEqual([7, 5, 11, 7]);
    for (const k of ATELIER_PREDICT) {
      expect(k % 2, `${k}`).toBe(1);
      expect(prime(k), `${k}`).toBe(false);
    }
    // Inès's labels, started with 5: the same four, in another order
    expect(product(INES)).toBe(LOTS.free);
    expect([...INES].sort((a, b) => a - b)).toEqual(factors(LOTS.free));
    expect(INES).not.toEqual(factors(LOTS.free));
    // Sacha: 60 = 4 × 15, a product whose factors are not prime
    expect(4 * 15).toBe(60);
    expect([prime(4), prime(15)]).toEqual([false, false]);
    expect(right(S.why4)).toEqual(['Partager en 4, c’est partager en 2, puis encore en 2']);
    // the copy: 780 = 2 × 2 × 3 × 5 × 13, 13 cartons of 60 pots
    expect(factors(780)).toEqual([2, 2, 3, 5, 13]);
    expect([780 / 2, 780 / 4, 780 / 12, 780 / 60, 780 / 13]).toEqual([390, 195, 65, 13, 60]);
    expect(holesOf(S.copy)).toEqual(['390', '195', '65', '13', 'facteur', 'juste', '60']);
  });
  it('l’étiqueteuse: 72 = 2³ × 3², a carton 2² × 3² × 5 of 180 pots, 1 400 = 2³ × 5² × 7, 196 = 14², not 72', () => {
    const S = place('etiquettes').set;
    expect(product(PILE)).toBe(72);
    expect(factors(72)).toEqual(PILE);
    expect(product(CARTON.map(({ p, e }) => p ** e))).toBe(180);
    expect(STORY.talk.etiquettes.potsOk).toContain('180');
    expect(POWERS_PREDICT.map(([p, e]) => p ** e)).toEqual([8, 9, 16, 25]);
    // a power read as a product would give another number: the prediction tells the two apart
    for (const [p, e] of POWERS_PREDICT) expect(p * e, `${p}^${e}`).not.toBe(p ** e);
    expect(product(BIG_LABELS)).toBe(1400);
    expect(factors(1400)).toEqual(BIG_LABELS);
    // two identical trays: 196 splits in two equal halves (2 × 7 = 14), 72 cannot
    expect(product(TRAYS.square)).toBe(196);
    expect(factors(196)).toEqual(TRAYS.square);
    expect([isSquare(196), Math.sqrt(196)]).toEqual([true, 14]);
    expect(product(TRAYS.odd)).toBe(72);
    expect(isSquare(72)).toBe(false);
    expect(TRAYS.odd.filter((p) => p === 2).length % 2).toBe(1); // a 2 without its partner
    // Sacha: 2 × 3³ is 54, not 18
    expect([2 * 3 * 3, 2 * 3 ** 3]).toEqual([18, 54]);
    expect(right(S.exponent)).toEqual(['Le nombre de fois où le facteur revient']);
    // the copy: 1 400 = 2³ × 5² × 7; 2⁴ × 3 × 5² = 1 200 < 1 400
    expect(2 ** 4 * 3 * 5 ** 2).toBe(1200);
    expect(holesOf(S.copy)).toEqual(['3', '2', '1', '16', '25', '1200', 'grosse']);
  });
  it('l’étal: 91 = 7 × 13; 97 prime after 2, 3, 5, 7; 221 = 13 × 17 needs 11 and 13; the predictions 11, 7, 13, 7', () => {
    const S = place('etal').set;
    expect(factors(ETAL.first)).toEqual([7, 13]);
    expect(prime(ETAL.prime)).toBe(true);
    expect(lastTry(ETAL.prime)).toBe(7);
    expect(11 * 11).toBeGreaterThan(ETAL.prime);
    expect(factors(ETAL.sacha)).toEqual([13, 17]);
    expect(lastTry(ETAL.sacha)).toBe(13);
    expect([11 * 11, 13 * 13]).toEqual([121, 169]);
    expect(STORY.talk.etal.full221).toContain('$221 = 13 \\times 17$');
    // the predictions: four primes, each with its own last try
    expect(ETAL_PREDICT.map(lastTry)).toEqual([11, 7, 13, 7]);
    for (const k of ETAL_PREDICT) expect(prime(k), `${k}`).toBe(true);
    expect(right(S.why97)).toHaveLength(1);
    // « deux essais suffisent, 2 et 3 » for 23
    expect([prime(23), lastTry(23)]).toEqual([true, 3]);
    // the copy: 143 = 11 × 13; 149 is prime, its last try 11 since 13 × 13 = 169 > 149
    expect(factors(143)).toEqual([11, 13]);
    expect([prime(149), lastTry(149), 13 * 13 > 149]).toEqual([true, 11, true]);
    expect(holesOf(S.copy)).toEqual(['13', 'n’est pas', '11', '169', 'est']);
  });
  it('le bureau: 2 431 = 11 × 13 × 17; the predictions’ first 0 at 11, 13, 7; 4 641 = 3 × 7 × 13 × 17; 3 127 = 53 × 59', () => {
    const S = place('bureau').set;
    expect(factors(SHEET_N)).toEqual([11, 13, 17]);
    expect(SHEET_N / 11).toBe(221);
    // what he filled stays after a division: the row of 13, just clicked, is past the square line of the 17 left in B1
    expect(221 / 13).toBe(17);
    expect(13 * 13).toBeGreaterThan(17);
    expect(lastTry(17)).toBe(3); // 17 is prime: nothing past the square
    expect(SHEET_PREDICT.map((k) => factors(k)[0])).toEqual([11, 13, 7]);
    expect(SHEET_PREDICT.map(factors)).toEqual([
      [11, 17, 19],
      [13, 17, 23],
      [7, 13, 23],
    ]);
    // every first 0 is a row of the sheet's column A (the primes up to 53)
    for (const k of SHEET_PREDICT) expect(factors(k)[0]).toBeLessThanOrEqual(53);
    expect(factors(PROGRAM_N)).toEqual([3, 7, 13, 17]);
    expect(STORY.talk.bureau.programOk).toContain('3, 7, 13 et 17');
    // the program adds 1 to d: it tries 4, 6 and 8 too, and none of them divides what is left then
    let left = PROGRAM_N;
    for (let d = 2; left > 1; d += 1) {
      if ([4, 6, 8].includes(d)) expect(left % d, `${d}`).not.toBe(0);
      while (left % d === 0) left /= d;
    }
    // Sacha read to 47; 53 × 53 = 2 809 does not pass 3 127, whose first divisor IS 53
    expect(factors(SACHA_SHEET.n)).toEqual([53, 59]);
    expect(53 * 53).toBe(2809);
    expect(lastTry(SACHA_SHEET.n)).toBe(53);
    expect(SACHA_SHEET.read).toBeLessThan(53);
    expect(prime(SACHA_SHEET.read)).toBe(true);
    // the copy: the remainders of 6 409 by 2 … 17, then 493 = 17 × 29
    const ds = [2, 3, 5, 7, 11, 13, 17];
    expect(S.copy.table.head.slice(1).map(Number)).toEqual(ds);
    expect(S.copy.table.rows[0].slice(1).map(Number)).toEqual(ds.map((d) => 6409 % d));
    expect(factors(6409)).toEqual([13, 17, 29]);
    expect(6409 / 13).toBe(493);
    expect(holesOf(S.copy)).toEqual(['13', '493', '29', 'premier', '3']);
    expect(right(S.zero)).toEqual(['Le diviseur de cette ligne divise le nombre']);
  });
  it('the windows’ formulas and examples, the tests’ questions and the labs are right', () => {
    const W = STORY.windows;
    expect(W[KEYS[0]].formula).toBe('60 = 2 \\times 2 \\times 3 \\times 5');
    expect(W[KEYS[1]].formula).toBe('72 = 2^3 \\times 3^2');
    expect(W[KEYS[2]].formula).toBe('11 \\times 11 = 121 > 97');
    expect(W[KEYS[3]].formula).toBe('2\\,431 = 11 \\times 13 \\times 17');
    // the exams: 126, 360, 139, 1 147
    expect(factors(126)).toEqual([2, 3, 3, 7]);
    expect(factors(360)).toEqual([2, 2, 2, 3, 3, 5]);
    expect([prime(139), lastTry(139)]).toEqual([true, 11]);
    const upTo31 = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31];
    expect(upTo31.map((d) => 1147 % d)).toEqual([1, 1, 2, 6, 3, 3, 8, 7, 20, 16, 0]);
    expect(W[KEYS[3]].exam.ask).toContain('1, 1, 2, 6, 3, 3, 8, 7, 20, 16 et 0');
    expect(factors(1147)).toEqual([31, 37]);
    // the check-up
    expect(35 % 5).toBe(0);
    expect([prime(23), prime(21), prime(27)]).toEqual([true, false, false]);
    expect(factors(51)).toEqual([3, 17]);
    expect([132 % 11, 132 % 5, 132 % 9]).toEqual([0, 2, 6]);
    // the last round
    expect(factors(301)).toEqual([7, 43]);
    expect([301 % 3, 3 + 0 + 1]).toEqual([1, 4]);
    expect([2 ** 3, 2 ** 2 * 3 * 5, 2 * 3 * 5, 2 ** 3 * 3 * 5]).toEqual([8, 60, 30, 120]);
    expect(lastTry(101)).toBe(7);
    expect([2 ** 2 * 3 * 7, 2 * 74, 2 ** 3 * 9, 2 * 5 ** 2]).toEqual([84, 148, 72, 50]);
    expect(prime(74)).toBe(false);
    // the labs: his number through the window's method
    expect(LAB_RANGE).toEqual([2, 9999]);
    expect(W[KEYS[0]].lab).toEqual({ kind: 'decompose', first: 60 });
    expect(labLines(W[KEYS[0]].lab, 60)).toEqual([
      'Je divise par 2, puis 2, puis 3, puis 5.',
      '$60 = 2 \\times 2 \\times 3 \\times 5$',
    ]);
    expect(labLines(W[KEYS[1]].lab, 72)).toEqual([
      '$72 = 2 \\times 2 \\times 2 \\times 3 \\times 3$',
      '$72 = 2^{3} \\times 3^{2}$',
    ]);
    expect(labLines(W[KEYS[2]].lab, 97)).toEqual([
      'J’essaie 2, 3, 5, 7.',
      '$11 \\times 11 = 121 > 97$ : 97 est premier.',
    ]);
    expect(labLines(W[KEYS[2]].lab, 221)[1]).toBe('$221 = 13 \\times 17$ : il n’est pas premier.');
    expect(labLines(W[KEYS[3]].lab, SHEET_N)).toEqual([
      'Premier reste 0 à la ligne du 11.',
      '$2\\,431 = 11 \\times 221$',
    ]);
    expect(labLines(W[KEYS[3]].lab, 9973)).toEqual(['Aucun reste 0 avant le carré : 9 973 est premier.']);
    // every whole number the lab accepts gets an answer whose product is the number
    for (let k = LAB_RANGE[0]; k <= 1200; k += 1) {
      const line = labLines(W[KEYS[0]].lab, k).at(-1);
      if (prime(k)) expect(line, `${k}`).toContain('est premier');
      else
        expect(line, `${k}`).toBe(
          `$${String(k).replace(/\B(?=(\d{3})+(?!\d))/g, '\\,')} = ${factors(k).join(' \\times ')}$`,
        );
    }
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
    expect(lists.length).toBeGreaterThanOrEqual(12);
    for (const [name, list] of lists) {
      expect(right(list), name).toHaveLength(1);
      for (const c of list.filter((x) => !x.right)) expect(c.why.length, `${name}: ${c.text}`).toBeGreaterThan(10);
    }
    for (const [name, list] of lists)
      for (const c of list) if (c.family) expect(Object.keys(STORY.families), name).toContain(c.family);
    // every family is met somewhere
    const met = new Set(lists.flatMap(([, list]) => list.map((c) => c.family)).filter(Boolean));
    for (const f of Object.keys(STORY.families)) if (f !== 'ordre') expect(met, f).toContain(f);
  });
  it('its numbers are its own: none is asked in the class test, none but 180 in the exercise bank', () => {
    expect(BANK.length).toBe(50);
    expect([askedInClass.has(151), askedInBank.has(127)]).toEqual([true, true]); // the readers do read
    const copies = [780, 143, 149, 6409, COLLINE, MOULIN];
    const exams = [126, 360, 139, 1147];
    const rush = [301, 101, 84, 148, 56, 50];
    const headline = [
      ...Object.values(LOTS),
      ...ATELIER_PREDICT,
      ...[72, 180, 1400, 1200, 196],
      ...Object.values(ETAL),
      ...ETAL_PREDICT,
      ...[SHEET_N, ...SHEET_PREDICT, PROGRAM_N, SACHA_SHEET.n],
      ...copies,
      ...exams,
      ...rush,
    ];
    expect(headline.filter((k) => askedInClass.has(k))).toEqual([]);
    // 180 is kept (design page, « Not taken from the bank »): a carton's content, read from its label, not decomposed
    expect(headline.filter((k) => askedInBank.has(k))).toEqual([180]);
  });
  it('no reason gives a number the place is about to ask: the predictions stay his', () => {
    for (const [id, asked] of [
      ['atelier', ATELIER_PREDICT],
      ['etiquettes', POWERS_PREDICT.map(([p, e]) => p ** e)],
      ['etal', ETAL_PREDICT],
      ['bureau', SHEET_PREDICT],
    ]) {
      const { set } = place(id);
      const whys = Object.entries(set)
        .filter(([k, v]) => k !== 'sacha' && Array.isArray(v) && v[0]?.text) // Sacha comes after the predictions
        .flatMap(([, v]) => v)
        .filter((c) => c.why);
      for (const c of whys) for (const k of numbersIn(c.why)) expect(asked, c.why).not.toContain(k);
    }
    for (const c of place('etiquettes').set.exponent) expect(c.why ?? '', c.why).not.toContain('2^3');
  });
  it('a wrong answer’s reason never says the right one, nor does the atelier name the separator that works', () => {
    for (const q of [...STORY.check.questions, ...STORY.rush.questions]) {
      const n = /^\$?\d+\$?$/.test(q.right) ? Number(q.right.replace(/\$/g, '')) : null;
      for (const [t, why] of q.wrong) if (n !== null) expect(numbersIn(why), `${q.q} ${t}`).not.toContain(n);
    }
    const whyOf = (list, t) => list.find((c) => c.text.startsWith(t)).why;
    expect(whyOf(place('etal').set.sacha, 'Rien')).not.toMatch(/11|13|121|169/);
    expect(STORY.check.questions[0].wrong[0][1]).not.toMatch(/tombe juste|sans reste/);
    expect(STORY.talk.atelier.order(5)).toContain('5');
    expect(STORY.talk.atelier.order(5)).not.toMatch(/3|2/);
  });
  it('his number comes back in good French: 0 and 1 singular, a comma, a space between the thousands', () => {
    const E = STORY.talk.etiquettes;
    expect(E.predNo(0)).toMatch(/^0 pot\u202f\?/);
    expect(E.predNo(1)).toMatch(/^1 pot\u202f\?/);
    expect(E.predNo(1.5)).toMatch(/^1,5 pot\u202f\?/);
    expect(E.predNo(2.5)).toMatch(/^2,5 pots\u202f\?/);
    expect(numbersIn(E.predNo(12000))[0]).toBe(12000);
    expect(E.predNo(12000)).not.toContain('12000');
    // true on both sides of the right exponent
    expect(E.expNo(2, 2)).toContain('ne compte pas 2 étiquettes');
    expect(E.expNo(1, 2)).toContain('ne compte pas 1 étiquette\u00a0:');
    for (const t of [
      STORY.talk.atelier.predShelf(2.5),
      STORY.talk.etal.predShelf(2.5),
      STORY.talk.bureau.predNoLine(2.5),
      E.potsNo(2.5),
    ])
      expect(t).toContain('2,5');
  });
  it('« facteur premier », « décomposé » are born in the atelier’s DIRE, « exposant » in the étiqueteuse’s', () => {
    const before = [STORY.hello, STORY.hook.ask, STORY.hook.after, ...textsOf(STORY.check)];
    const born1 = [...before, ...textsOf(talkBefore('atelier', 'named2')), ...textsOf(place('atelier').set.why4)];
    for (const t of born1) expect(t, t).not.toMatch(/facteurs? premiers?|décompos/i);
    expect(STORY.talk.atelier.named2).toMatch(/décomposé en facteurs premiers/);
    const born2 = [...born1, ...textsOf(talkBefore('etiquettes', 'dire')), ...textsOf(STORY.talk.atelier)];
    for (const t of born2) expect(t, t).not.toMatch(/exposant/i);
    expect(STORY.talk.etiquettes.dire).toMatch(/s’appelle un exposant/);
  });
  it('every sentence of a place’s talk is used by the place, and the place asks for none that is not written', () => {
    for (const [id, src] of [
      ['atelier', atelierSrc],
      ['etiquettes', etiquettesSrc],
      ['etal', etalSrc],
      ['bureau', bureauSrc],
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
  it('a card is four lines at most: ≤ 150 characters, and a formula of Zéro’s card is short and has one « = »', () => {
    for (const talk of Object.values(STORY.talk))
      for (const [k, v] of Object.entries(talk)) {
        const t = typeof v === 'function' ? String(v(2431, 2431)) : v;
        expect(t.length, k).toBeLessThanOrEqual(150);
        // the card's text column is about 218 px: a chain is cut, one formula per « = » (no « 60 = 2 × 2 × 3 × 5 »)
        for (const [, f] of t.matchAll(/\$([^$]*)\$/g)) {
          const shown = f
            .replace(/\\times/g, '×')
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
      const plain = t.split(/\$[^$]*\$/).join(' ');
      expect(plain, t).not.toMatch(/ [:?!;]/);
    }
  });
});

describe('the voice', () => {
  const lines = Object.entries(STORY.voice.lines);
  const shownNumbers = new Set([...Array(13).keys(), ...textsOf({ ...STORY, voice: null }).flatMap(numbersIn)]);
  it('every fixed sentence is voiced, read aloud without a formula sign, at most 150 characters on screen', () => {
    expect(lines.length).toBeGreaterThan(80);
    for (const [id, l] of lines) {
      expect(l.say, id).toBeTruthy();
      expect(l.say, id).not.toMatch(/[$\\{}=<>+×÷−€&_;²^[\]]|TODO|undefined|\d-\d|\bMme\b|%/);
      expect(l.screen, id).toBeTruthy();
    }
    for (const [id, l] of lines.filter(([i]) => /^(at|et|ea|bu)-/.test(i)))
      expect(l.screen.length, id).toBeLessThanOrEqual(150);
  });
  it('one equality, one verb: never « est égal à 169 dépasse 139 », never two numbers glued over two lines', () => {
    for (const [id, l] of lines) {
      for (const part of l.say.split(/[.,:;?!]| et /)) {
        expect((part.match(/est égal à/g) ?? []).length, `${id}: ${l.say}`).toBeLessThanOrEqual(1);
        expect(part, id).not.toMatch(/est égal à [\dfois ]+(ne |dépasse|est |vaut)/);
      }
      // every number said is a number shown somewhere in the story
      for (const k of numbersIn(l.say)) expect(shownNumbers.has(k), `${id}: ${k}`).toBe(true);
    }
    expect(spokenLines(['$360 = 3 \\times 5$', '$360 = 15 \\times 24$'])).toBe(
      '360 est égal à 3 fois 5. 360 est égal à 15 fois 24',
    );
    expect(spoken('$2^3 = 2 \\times 4 = 8$')).toBe('2 au cube est égal à 2 fois 4, soit 8');
  });
  it('what the console only SHOWS has no line: a question, its how-to, a goal, a button, the rule plate', () => {
    const ids = lines.map(([id]) => id);
    for (const id of [
      'at-shareHow',
      'at-dire1Q',
      'at-goalShare',
      'at-rule',
      'et-pileQ',
      'ea-rowsHow',
      'bu-stepBtn',
      'bu-b1Small',
    ])
      expect(ids).not.toContain(id);
    expect(ids).toEqual(
      expect.arrayContaining([
        'at-hello',
        'et-named',
        'ea-prime97',
        'bu-primeOk',
        'rush-copy',
        'hook',
        'win-arret-trap',
      ]),
    );
  });
  it('a formula is read the way it is said: « est égal à », « au carré », « au cube », « puissance », « fois »', () => {
    expect(spoken('$3\\,136 = 56 \\times 56$')).toBe('3136 est égal à 56 fois 56');
    expect(spoken('$72 = 2^3 \\times 3^2$')).toBe('72 est égal à 2 au cube fois 3 au carré');
    expect(spoken('$2^4 \\times 3$')).toBe('2 puissance 4 fois 3');
    expect(spoken('$11 \\times 11 = 121 > 97$')).toBe('11 fois 11 est égal à 121 est supérieur à 97');
    expect(spoken('Mme Castel compte 2 431 pots.')).toBe('Madame Castel compte 2431 pots.');
    expect(spoken('1) Décompose 780. 2) Justifie.')).toBe('Un: Décompose 780. Deux: Justifie.');
    expect(spoken('Annonce-le AVANT 🍯 !')).toBe('Annonce-le avant!');
  });
});
