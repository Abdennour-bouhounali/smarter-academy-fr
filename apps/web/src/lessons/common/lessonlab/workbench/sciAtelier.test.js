// « La virgule qui voyage »: every number of the wall, every reading, every problem's steps — and each view renders.
import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  MAX_CELLS,
  SITUATIONS,
  OWN,
  KINDS,
  parsePlain,
  fromValue,
  valueOf,
  roundSig,
  cellsOf,
  writtenTex,
  fullTex,
  sciTex,
  sciKey,
  atelierOf,
  jumpTo,
  jumpsOf,
  rowOf,
  zerosOf,
  collegeScreen,
  phoneScreen,
  screenCells,
  entryOf,
  parseCalc,
  pressKey,
  inBase,
  partnersOf,
  partnerOf,
  neighboursOf,
  compareOf,
  stripAt,
  frWords,
  countWords,
  durationWords,
  PROBLEMS,
  problemOf,
  solve,
  FAMILIES,
  familyItems,
  unitsOf,
  inUnit,
} from './sciAtelier';
import { SciAtelier } from './tools/SciAtelier';

const n = (text) => parsePlain(text);
const nb = ' ';

describe('numbers', () => {
  it('reads what he types, the French way or not', () => {
    expect(n('150 000 000')).toEqual({ digits: '15', order: 8 });
    expect(n('0,000 07')).toEqual({ digits: '7', order: -5 });
    expect(n('3.84')).toEqual({ digits: '384', order: 0 });
    expect(n(',5')).toEqual({ digits: '5', order: -1 });
    expect(n('0')).toBeNull();
    expect(n('12a')).toBeNull();
    expect(n('123456789')).toBeNull(); // nine significant digits
    expect(n('1' + '0'.repeat(26))).toBeNull(); // 27 boxes
  });
  it('writes a number in full, on the row and in scientific notation', () => {
    const d = n('150000000');
    expect(fullTex(d)).toBe('150\\,000\\,000');
    expect(sciTex(d)).toBe('1{,}5 \\times 10^{8}');
    expect(sciKey(d)).toBe('1.5E8');
    expect(writtenTex('7', -4)).toBe('0{,}000\\,07');
    expect(sciTex(n('0,00007'))).toBe('7 \\times 10^{-5}');
    expect(valueOf(n('0,00007'))).toBeCloseTo(7e-5, 15);
    expect(fromValue(142.857142857)).toEqual({ digits: '14285714', order: 2 });
    expect(roundSig(fromValue(142.857), 3)).toEqual({ digits: '143', order: 2, exact: false });
    expect(roundSig(n('32000'), 3)).toEqual({ digits: '32', order: 4, exact: true });
  });
  it('counts boxes, with the « 0 » before the comma of a small number', () => {
    expect(cellsOf(n('384000'), 6)).toBe(6);
    expect(cellsOf(n('384000'), 1)).toBe(3);
    expect(cellsOf(n('0,00007'), -4)).toBe(6);
  });
});

describe('the wall of real numbers', () => {
  const wall = SITUATIONS.filter((s) => s.id !== OWN);
  it('has at least 14 true numbers, each readable, in a known kind, on the strip', () => {
    expect(wall.length).toBeGreaterThanOrEqual(14);
    expect(SITUATIONS[0].id).toBe(OWN);
    expect(new Set(SITUATIONS.map((s) => s.id)).size).toBe(SITUATIONS.length);
    for (const s of wall) {
      const num = n(s.text);
      expect(num, s.id).not.toBeNull();
      expect(KINDS[s.kind], s.id).toBeDefined();
      const v = Math.log10(valueOf(inBase(s, num)));
      expect(v, s.id).toBeGreaterThanOrEqual(-10);
      expect(v, s.id).toBeLessThan(25);
    }
  });
  it('holds the values the lesson speaks of', () => {
    const v = (id) => valueOf(n(SITUATIONS.find((s) => s.id === id).text));
    expect(v('terre-soleil')).toBe(1.5e8);
    expect(v('terre-lune')).toBe(384000);
    expect(v('lumiere')).toBe(3e5);
    expect(v('humains')).toBe(8.2e9);
    expect(v('cellules')).toBe(3e13);
    expect(v('disque')).toBe(1e12);
    expect(v('annee')).toBe(365 * 24 * 3600);
    expect(v('terre-masse')).toBe(5.97e24);
    expect(v('virus')).toBe(1e-7);
    expect(v('cheveu')).toBe(7e-5);
    expect(v('moustique')).toBe(2e-6);
    expect(v('atome')).toBe(1e-10);
  });
});

describe('the travelling comma', () => {
  it('starts on the Earth–Sun distance written in full', () => {
    const at = atelierOf(null);
    expect(at).toMatchObject({ view: 'comma', point: 9, exp: 0, sci: false });
    expect(at.sit.id).toBe('terre-soleil');
  });
  it('keeps the number: point + exp never changes, and point 1 is THE scientific notation', () => {
    const at = atelierOf({ sit: 'terre-soleil', point: 1 });
    expect(at).toMatchObject({ exp: 8, sci: true });
    expect(atelierOf({ sit: 'cheveu', point: 1 })).toMatchObject({ exp: -5, sci: true });
    expect(atelierOf({ sit: 'cheveu' })).toMatchObject({ point: -4, exp: 0 });
  });
  it('stops when the row is full, and refuses a point that does not fit', () => {
    const big = n(SITUATIONS.find((s) => s.id === 'terre-masse').text);
    expect(jumpTo(big, 25, 1)).toBe(26);
    expect(jumpTo(big, 26, 1)).toBeNull();
    expect(jumpTo(n('7'), -23, -1)).toBe(-24); // 26 boxes: 0,000…7
    expect(jumpTo(n('7'), -24, -1)).toBeNull();
    expect(cellsOf(n('7'), -24)).toBe(MAX_CELLS);
    expect(atelierOf({ sit: 'terre-masse', point: 40 }).point).toBe(25);
  });
  it('his own number, or 2026 while he types something unreadable', () => {
    expect(atelierOf({ sit: OWN, own: '0,0045' }).num).toEqual({ digits: '45', order: -3 });
    const bad = atelierOf({ sit: OWN, own: 'abc' });
    expect(bad.ownOk).toBe(false);
    expect(bad.num).toEqual({ digits: '2026', order: 3 });
  });
  it('says the jumps', () => {
    expect(jumpsOf(8)).toMatchObject({ count: 8, dir: 'left', say: '8 sauts vers la gauche' });
    expect(jumpsOf(-1)).toMatchObject({ count: 1, dir: 'right', say: '1 saut vers la droite' });
    expect(jumpsOf(0).dir).toBe('none');
    expect(jumpsOf(0).say).toBe('0 saut\u00a0: le nombre est écrit en entier.');
  });
  it('names the places and the classes, and tells real digits from needed zeros', () => {
    const r = rowOf(n('384000'), 6);
    expect(r.cells.map((c) => c.k)).toEqual([5, 4, 3, 2, 1, 0]);
    expect(r.cells.map((c) => c.sig)).toEqual([true, true, true, false, false, false]);
    expect(r.classes.map((c) => c.name)).toEqual(['mille', 'unités']);
    const small = rowOf(n('0,00007'), -4);
    expect(small.cells.map((c) => c.d).join('')).toBe('000007');
    expect(small.cells.map((c) => c.k)).toEqual([0, -1, -2, -3, -4, -5]);
    expect(small.cells.at(-1).sig).toBe(true);
    expect(small.classes.map((c) => c.name)).toEqual(['unités', 'millièmes', 'millionièmes']);
    const sci = rowOf(n('384000'), 1);
    expect(sci.cells.map((c) => c.name)).toEqual(['unités', 'dixièmes', 'centièmes']);
  });
  it('counts the zeros written — not the jumps', () => {
    expect(zerosOf(n('384000'), 6)).toBe(3);
    expect(zerosOf(n('0,00007'), -4)).toBe(5);
    expect(zerosOf(n('384000'), 1)).toBe(0);
  });
});

describe('what a calculator shows', () => {
  it('the college calculator: in full from 0,01 to ten digits, then × 10ⁿ', () => {
    expect(collegeScreen(n('150000000'))).toEqual({ sci: false, text: `150${nb}000${nb}000` });
    expect(collegeScreen(n('8200000000'))).toEqual({ sci: false, text: `8${nb}200${nb}000${nb}000` });
    expect(collegeScreen(n('15000000000'))).toEqual({ sci: true, mant: '1,5', exp: 10 });
    expect(collegeScreen(n('0,05'))).toEqual({ sci: false, text: '0,05' });
    expect(collegeScreen(n('0,00007'))).toEqual({ sci: true, mant: '7', exp: -5 });
  });
  it('the phone: nine digits, then « E »', () => {
    expect(phoneScreen(n('384000'))).toEqual({ sci: false, text: `384${nb}000` });
    expect(phoneScreen(n('150000000'))).toEqual({ sci: false, text: `150${nb}000${nb}000` });
    expect(phoneScreen(n('8200000000'))).toEqual({ sci: true, text: '8,2E9' });
    expect(phoneScreen(n('0,0000001'))).toEqual({ sci: false, text: '0,0000001' });
    expect(phoneScreen(n('0,000000001'))).toEqual({ sci: true, text: '1E-9' });
  });
  it('the cases of the screen, and how he types a number', () => {
    expect(screenCells(n('150000000'))).toEqual({ digits: '150000000', comma: null });
    expect(screenCells(n('0,00007'))).toEqual({ digits: '000007', comma: 1 });
    expect(entryOf(n('150000000'))).toBe('1,5E8');
    expect(entryOf(n('0,00007'))).toBe('7E-5');
  });
  it('reads a display typed back', () => {
    expect(parseCalc('1.5E8')).toEqual({ digits: '15', order: 8 });
    expect(parseCalc('2,5e-4')).toEqual({ digits: '25', order: -4 });
    expect(parseCalc('3×10^-7')).toEqual({ digits: '3', order: -7 });
    expect(parseCalc('6,02 x 10^23')).toEqual({ digits: '602', order: 23 });
    expect(parseCalc('15E7')).toEqual({ digits: '15', order: 8 });
    expect(parseCalc('0,0004')).toEqual({ digits: '4', order: -4 });
    expect(parseCalc('1E40')).toBeNull();
    expect(parseCalc('-3')).toBeNull();
    expect(parseCalc('abc')).toBeNull();
  });
  it('its keys write what a calculator writes', () => {
    let t = '';
    for (const k of ['1', ',', '5', '×10ˣ', '−', '7']) t = pressKey(t, k);
    expect(t).toBe('1,5E-7');
    expect(parseCalc(t)).toEqual({ digits: '15', order: -7 });
    expect(pressKey(t, '×10ˣ')).toBe(t);
    expect(pressKey(t, 'DEL')).toBe('1,5E-');
    expect(pressKey(t, 'AC')).toBe('');
    expect(pressKey('', '×10ˣ')).toBe('');
  });
});

describe('comparing two numbers', () => {
  const sit = (id) => SITUATIONS.find((s) => s.id === id);
  const base = (id) => inBase(sit(id), n(sit(id).text));
  it('every situation has partners of its own kind', () => {
    for (const s of SITUATIONS) expect(partnersOf(s).length, s.id).toBeGreaterThan(0);
    expect(partnerOf(sit('terre-soleil'), 'cheveu').id).toBe('cheveu');
    expect(partnerOf(sit('terre-soleil'), 'humains').id).toBe(partnersOf(sit('terre-soleil'))[0].id);
  });
  it('the Sun is about 390 times as far as the Moon: powers first, then the factors', () => {
    const c = compareOf(base('terre-soleil'), base('terre-lune'));
    expect(c.bigger).toBe('a');
    expect(c.powers).toBe(3);
    expect(sciKey(c.ratio)).toBe('3.91E2');
    expect(c.tex[1]).toBe('\\dfrac{1{,}5}{3{,}84} \\times 10^{11 - 8}');
    expect(c.tex[2]).toBe('\\approx 0{,}391 \\times 10^{3}');
  });
  it('a hair against the light-year-long distances: negative exponents subtract too', () => {
    const c = compareOf(base('cheveu'), base('virus'));
    expect(c.powers).toBe(2);
    expect(sciKey(c.ratio)).toBe('7E2');
    expect(c.tex[1]).toBe('\\dfrac{7}{1} \\times 10^{-5 + 7}');
    expect(compareOf(base('virus'), base('cheveu')).bigger).toBe('b');
    expect(compareOf(n('5'), n('5')).bigger).toBe('same');
  });
  it('places every number on the strip and finds its neighbours', () => {
    expect(stripAt(n('0,0000000001'))).toBe(0);
    expect(stripAt(n('1'))).toBeCloseTo(10 / 35, 10);
    const near = neighboursOf(sit('cheveu'), n('0,00007'));
    expect(near.below.id).toBe('globule');
    expect(near.above.id).toBe('sable');
  });
});

describe('words', () => {
  it('French numbers and counts', () => {
    expect(frWords(32000)).toBe(`32${nb}000`);
    expect(frWords(1.2849)).toBe('1,28');
    expect(countWords(441504000)).toBe('442 millions');
    expect(countWords(1.5e9)).toBe('1,5 milliard');
    expect(countWords(1.23e10)).toBe('12,3 milliards');
    expect(countWords(307.5)).toBe('308');
    expect(countWords(3e13)).toBe('$3 \\times 10^{13}$');
  });
  it('durations the everyday way', () => {
    expect(durationWords(500)).toBe('8 min 20 s');
    expect(durationWords(1.28)).toBe('1,3 s');
    expect(durationWords(7200)).toBe('2 h');
    expect(durationWords(1e6)).toBe('12 jours');
    expect(durationWords(1e9)).toBe('31,7 ans');
  });
});

describe('real problems', () => {
  const run = (id, data) => solve(problemOf({ problem: id, data: data ? { [id]: data } : undefined }));
  it('there are at least six, each with data he can change', () => {
    expect(PROBLEMS.length).toBeGreaterThanOrEqual(6);
    for (const p of PROBLEMS) {
      expect(
        p.data.some((d) => d.options.length > 1),
        p.id,
      ).toBe(true);
      expect(p.ops.length, p.id).toBe(p.data.length - 1);
      for (const d of p.data) for (const o of d.options) expect(n(o.text), `${p.id} ${o.text}`).not.toBeNull();
      // every choice of every datum gives a result and its words
      for (const d of p.data)
        for (let i = 0; i < d.options.length; i++) {
          const s = run(p.id, { [d.id]: i });
          expect(valueOf(s.result), `${p.id} ${d.id} ${i}`).toBeGreaterThan(0);
          expect(s.words, `${p.id} ${d.id} ${i}`).toMatch(/\S/);
        }
    }
  });
  it('the light of the Sun: 500 s, 8 min 20 s', () => {
    const s = run('lumiere');
    expect(sciKey(s.result)).toBe('5E2');
    expect(s.steps[1].tex[0]).toBe(
      '\\dfrac{1{,}5 \\times 10^{8}}{3 \\times 10^{5}} = \\dfrac{1{,}5}{3} \\times 10^{8 - 5}',
    );
    expect(s.steps[2].tex[0]).toBe('= 0{,}5 \\times 10^{3}');
    expect(s.steps[3].tex[0]).toBe('= 5 \\times 10^{2}');
    expect(s.words).toBe('Depuis le Soleil, la lumière met 8 min 20 s pour arriver.');
    expect(run('lumiere', { d: 0 }).words).toBe('Depuis la Lune, la lumière met 1,3 s pour arriver.');
  });
  it('the seconds of a life, the hairs, the photos, the hands, the mosquitoes, counting, the viruses', () => {
    expect(sciKey(run('secondes').result)).toBe('4.42E8');
    expect(run('secondes').words).toBe('À 14 ans, tu as vécu environ 442 millions de secondes.');
    expect(sciKey(run('cheveux').result)).toBe('1.43E2');
    expect(run('photos').words).toBe(`Environ 32${nb}000 photos, si toute la mémoire était libre.`);
    expect(sciKey(run('main').result)).toBe('3.08E2');
    expect(sciKey(run('moustiques').result)).toBe('1E5');
    expect(run('compter').words).toBe('Pour compter jusqu’à un milliard sans dormir, il faut 31,7 ans.');
    expect(sciKey(run('virus').result)).toBe('7E2');
  });
  it('a product whose first factor passes 10 is put back in scientific notation', () => {
    const s = run('main');
    const sayings = s.steps.map((x) => x.say);
    expect(sayings[0]).toBe('Les données en notation scientifique');
    expect(sayings).toContain('Un seul chiffre, pas zéro, avant la virgule');
    expect(s.steps[0].tex[0]).toBe(
      '8\\,200\\,000\\,000\\ \\text{personnes} = 8{,}2 \\times 10^{9}\\ \\text{personnes}',
    );
  });
  it('converts Go and Mo into octets first', () => {
    const s = run('photos');
    expect(s.steps[0].tex[0]).toBe('128\\ \\text{Go} = 1{,}28 \\times 10^{11}\\ \\text{octets}');
    expect(s.steps[0].tex[1]).toBe('4\\ \\text{Mo} = 4 \\times 10^{6}\\ \\text{octets}');
  });
  it('brings what he set back inside the options', () => {
    expect(problemOf({ problem: 'photos', data: { photos: { go: 99 } } }).data[0].at).toBe(4);
    expect(problemOf({ problem: 'nope' }).problem.id).toBe(PROBLEMS[0].id);
  });
});

describe('units and prefixes', () => {
  const at = (state) => atelierOf(state);
  it('the same digits, the comma moved by the unit', () => {
    const u = unitsOf({ unit: 'm', unitFrom: 'km' }, at({ sit: 'terre-soleil' }));
    expect(u).toMatchObject({ family: 'length', jumps: 3 });
    expect(fullTex(inUnit(u.baseNum, u.to))).toBe('150\\,000\\,000\\,000');
    const hair = unitsOf({ unit: 'um' }, at({ sit: 'cheveu' }));
    expect(fullTex(inUnit(hair.baseNum, hair.to))).toBe('70');
    const data = unitsOf({ family: 'data', unit: 'Go', unitFrom: 'o' }, at({ sit: 'telephone' }));
    expect(fullTex(inUnit(data.baseNum, data.to))).toBe('128');
    expect(data.jumps).toBe(-9);
  });
  it('a situation of another kind falls back to its family’s first number; a unit that does not fit is refused', () => {
    expect(unitsOf({}, at({ sit: 'humains' })).sit.id).toBe('terre-soleil');
    expect(unitsOf({ family: 'data' }, at({ sit: 'cheveu' })).sit.id).toBe('disque');
    const atom = unitsOf({ unit: 'km' }, at({ sit: 'atome' }));
    expect(atom.to.id).toBe('km'); // 0,000 000 000 000 1 km: 14 boxes
    const own = unitsOf({ unit: 'nm' }, at({ sit: OWN, own: `12345678${'0'.repeat(18)}` }));
    expect(own.to.id).toBe('m'); // 35 boxes in nm: too long, it stays in metres
  });
  it('each family has its own numbers on the wall', () => {
    for (const f of Object.keys(FAMILIES)) expect(familyItems(f).length).toBeGreaterThan(1);
  });
});

describe('the atelier renders each view', () => {
  const render = (state) => renderToStaticMarkup(createElement(SciAtelier, { state, setState: () => {} }));
  it.each([
    ['comma', { view: 'comma' }],
    ['comma', { view: 'comma', sit: 'cheveu', point: 1 }],
    ['comma', { view: 'comma', sit: OWN, own: '0,0045' }],
    ['calc', { view: 'calc', calc: '1.5E8' }],
    ['compare', { view: 'compare', sit: 'terre-soleil', b: 'cheveu' }],
    ['problem', { view: 'problem', problem: 'main' }],
    ['units', { view: 'units', sit: 'telephone', family: 'data', unit: 'Go', unitFrom: 'o' }],
  ])('%s', (view, state) => {
    const html = render(state);
    expect(html).toContain('data-lab-tool="sci-notation"');
    expect(html).toContain(`data-lab-view="${view}"`);
    expect(html).toContain('data-lab-tab="units"');
    if (view === 'comma') expect(html).toContain('data-lab-comma-drag');
    if (view === 'comma') expect(html).toContain('data-lab-comma="left"');
    if (view === 'calc') expect(html).toContain('data-lab-key="×10ˣ"');
    if (view === 'compare') expect(html).toContain('data-lab-b="cheveu"');
    if (view === 'problem') expect(html).toContain('data-lab-problem-pick="photos"');
    if (view === 'problem') expect(html).toContain('data-lab-result="3.08E2"');
    if (view === 'units') expect(html).toContain('data-lab-unit="Go"');
  });
  it('lights the badge on the scientific notation only', () => {
    expect(render({ sit: 'cheveu', point: 1 })).toContain('data-lab-sci="yes"');
    expect(render({ sit: 'cheveu' })).toContain('data-lab-sci="no"');
  });
});
