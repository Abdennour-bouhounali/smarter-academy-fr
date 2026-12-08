// « Vers le brevet — Vitesses, débits et volumes »: the shape of the unit's content, its numbers re-computed here by
// hand, and the numbers of its manipulations (each wrong setting is told apart from the right one, never equal to it).
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { UNIT } from './brevet';
import {
  BALLS,
  CHAINS,
  POWERS,
  QUESTS,
  TANK,
  TRAIN,
  TankPicture,
  TrainPicture,
  ballOf,
  ballVerdict,
  chainOf,
  chainVerdict,
  coefOf,
  num,
  orderOf,
  questVerdict,
  unitOf,
  valueOf,
} from './manips';
import { LESSON_CONFIG } from './lesson.config';

globalThis.window = globalThis.window ?? {};
const IDS = ['volumes', 'grandeurs', 'conversions'];
const right = (options) => options.find((o) => o.ok).t;
const wrongs = (options) => options.filter((o) => !o.ok).map((o) => o.t);
const NN = '\u00a0';

describe('the revision of « Vitesses, débits et volumes »', () => {
  it('has the unit’s three lessons, each with its manipulation, and a map that places them', () => {
    expect(UNIT.id).toBe(LESSON_CONFIG.unit);
    expect(UNIT.lessons.map((l) => l.id)).toEqual(IDS);
    expect(LESSON_CONFIG.priorKnowledge).toHaveLength(IDS.length);
    for (const l of UNIT.lessons) {
      expect(typeof l.Manip, l.id).toBe('function');
      expect(UNIT.map.tiles[l.id], l.id).toBeTruthy();
      expect(l.words.length, l.id).toBe(3);
      for (const w of l.words) expect(w.d, w.w).not.toMatch(/\$/); // a word's sense is shown as plain text
    }
    expect(new Set(UNIT.lessons.map((l) => l.Manip)).size).toBe(IDS.length);
    for (const link of UNIT.map.links) {
      expect(UNIT.links[link.id], link.id).toBeTruthy();
      link.id.split('-').forEach((id) => expect(IDS, link.id).toContain(id));
    }
    expect(Object.keys(UNIT.links).sort()).toEqual(UNIT.map.links.map((l) => l.id).sort());
    // three tiles and the box of what comes next: four different places
    expect(new Set([...Object.values(UNIT.map.tiles), UNIT.map.then].map((p) => `${p.left} ${p.top}`)).size).toBe(4);
  });
  it('a solved line and a quiz question have ONE right option, never always at the same place', () => {
    const places = [];
    for (const ex of UNIT.solved) {
      expect(typeof ex.picture.draw).toBe('function');
      expect(ex.lines).toHaveLength(4);
      for (const l of ex.lines) {
        expect(l.options.filter((o) => o.ok).length, l.tag).toBe(1);
        expect(new Set(l.options.map((o) => o.t)).size, l.tag).toBe(3);
        for (const o of l.options) expect(o.t.length, o.t).toBeLessThanOrEqual(32);
        for (const o of l.options.filter((x) => !x.ok)) expect(o.why, o.t).toBeTruthy();
        places.push(l.options.findIndex((o) => o.ok));
      }
    }
    expect(new Set(places).size).toBe(3);
    for (const q of UNIT.quiz) {
      expect(q.choices.filter((c) => c.ok).length, q.q).toBe(1);
      expect(new Set(q.choices.map((c) => c.t)).size, q.q).toBe(3);
      expect(IDS, q.q).toContain(q.lesson);
    }
    expect(new Set(UNIT.quiz.map((q) => q.choices.findIndex((c) => c.ok))).size).toBe(3);
    for (const l of UNIT.lessons) expect(UNIT.quiz.filter((q) => q.lesson === l.id).length, l.id).toBe(3);
  });
  it('never the word « faux », no money, no bet, French spaces before « : »', () => {
    const all = JSON.stringify(UNIT, (key, v) => (typeof v === 'function' ? undefined : v));
    expect(all).not.toMatch(/faux/i);
    expect(all).not.toMatch(/€|euro|prix|loterie|\bpari\b|\bmise\b/i);
    expect(all).not.toMatch(/ [:;?!]/); // fr() set the no-break spaces
    expect(all).not.toMatch(/'/);
    expect(all).not.toMatch(/\\leq(?!slant)|\\geq(?!slant)/);
    // a number of four digits or more written in plain text is grouped (by a no-break space)
    expect(all.replace(/\$[^$]*\$/g, '')).not.toMatch(/\d{4}/);
    // KaTeX refuses a no-break space inside a formula: fr() must find no « : » or « ? » with a space inside one
    for (const m of all.matchAll(/\$([^$]*)\$/g)) expect(m[1], m[1]).not.toMatch(/[\u00a0\u202f]/);
  });

  it('the rain tank: 90π, 18π, 339 L, emptied in 23 min', () => {
    const [cylinder, dome, litres, time] = UNIT.solved[0].lines;
    // by hand: π × 3² × 10 = 90π ; (4/3 × π × 27) ÷ 2 = 18π ; 108π ≈ 339,29 ; 339 ÷ 15 = 22,6
    const cyl = TANK.r ** 2 * TANK.h;
    const half = (4 * TANK.r ** 3) / 3 / 2;
    expect([cyl, half]).toEqual([90, 18]);
    const total = Math.round((cyl + half) * Math.PI);
    expect(total).toBe(339);
    const minutes = Math.round(total / TANK.flow);
    expect(minutes).toBe(23);
    expect(UNIT.solved[0].text).toContain(`rayon ${TANK.r} dm`);
    expect(UNIT.solved[0].text).toContain(`hauteur ${TANK.h} dm`);
    expect(UNIT.solved[0].text).toContain(`${TANK.flow} L/min`);
    expect(right(cylinder.options)).toBe(`π × ${TANK.r}² × ${TANK.h} = ${cyl}π dm³`);
    // the two slips: the radius not squared, the diameter for the radius
    expect(wrongs(cylinder.options)).toEqual([
      `π × ${TANK.r} × ${TANK.h} = ${TANK.r * TANK.h}π dm³`,
      `π × ${2 * TANK.r}² × ${TANK.h} = ${(2 * TANK.r) ** 2 * TANK.h}π dm³`,
    ]);
    expect(right(dome.options)).toBe(`(4/3 × π × ${TANK.r}³) ÷ 2 = ${half}π dm³`);
    // the whole ball, the radius squared
    expect(wrongs(dome.options)).toEqual([
      `4/3 × π × ${TANK.r}³ = ${2 * half}π dm³`,
      `(4/3 × π × ${TANK.r}²) ÷ 2 = ${(4 * TANK.r ** 2) / 3 / 2}π dm³`,
    ]);
    expect(right(litres.options)).toBe(`${cyl + half}π ≈ ${total} dm³ = ${total} L`);
    expect(wrongs(litres.options)).toContain(
      `${cyl}π − ${half}π = ${cyl - half}π ≈ ${Math.round((cyl - half) * Math.PI)} L`,
    );
    expect(litres.t).toContain(`${cyl}π + ${half}π = ${cyl + half}π`);
    expect(right(time.options)).toBe(`${total} ÷ ${TANK.flow} ≈ ${minutes} min`);
    expect(wrongs(time.options)).toContain(`${total} × ${TANK.flow} = 5${NN}085 min`);
    expect(total * TANK.flow).toBe(5085);
    expect((TANK.flow / total).toFixed(2)).toBe('0.04');
  });
  it('the train: 1,5 h, 180 km/h, 50 m/s, a tunnel crossed in 40 s', () => {
    const [time, kmh, ms, tunnel] = UNIT.solved[1].lines;
    expect(UNIT.solved[1].text).toContain(`${TRAIN.km} km`);
    expect(UNIT.solved[1].text).toContain('1 h 30 min');
    expect(UNIT.solved[1].text).toContain(`tunnel de ${TRAIN.tunnel} km`);
    // by hand: 1 h 30 min = 90 min = 1,5 h ; 270 ÷ 1,5 = 180 ; 180 000 ÷ 3 600 = 50 ; 2 000 ÷ 50 = 40
    expect((60 + 30) / 60).toBe(TRAIN.h);
    const speed = TRAIN.km / TRAIN.h;
    expect(speed).toBe(180);
    const perSecond = (speed * 1000) / 3600;
    expect(perSecond).toBe(50);
    const seconds = (TRAIN.tunnel * 1000) / perSecond;
    expect(seconds).toBe(40);
    expect(right(time.options)).toBe('1 h 30 min = 1,5 h');
    expect(right(kmh.options)).toBe(`${TRAIN.km} ÷ 1,5 = ${speed} km/h`);
    expect(wrongs(kmh.options)).toContain(`${TRAIN.km} × 1,5 = ${TRAIN.km * TRAIN.h} km/h`);
    expect((TRAIN.h / TRAIN.km).toFixed(3)).toBe('0.006');
    expect(right(ms.options)).toBe(`180${NN}000 m ÷ 3${NN}600 s = ${perSecond} m/s`);
    expect(wrongs(ms.options)).toEqual([`${speed} × 3,6 = 648 m/s`, `180${NN}000 m ÷ 60 s = 3${NN}000 m/s`]);
    expect(speed * 3.6).toBeCloseTo(648, 9);
    expect(right(tunnel.options)).toBe(`2${NN}000 ÷ ${perSecond} = ${seconds} s`);
    expect(wrongs(tunnel.options)).toEqual([
      `${TRAIN.tunnel} ÷ ${perSecond} = 0,04 s`,
      `2${NN}000 × ${perSecond} = 100${NN}000 s`,
    ]);
  });
  it('the quiz’s numbers hold', () => {
    const answer = (n) => UNIT.quiz[n].choices.find((c) => c.ok).t;
    expect(answer(0)).toBe('au cube');
    expect(answer(1)).toBe(`${10 / 2} cm`);
    expect(answer(2)).toContain('différence');
    expect(answer(3)).toBe(`${150 / 2} km/h`);
    expect(answer(4)).toBe(`${8 * 5} L`);
    expect(answer(5)).toBe('une masse volumique');
    expect(answer(6)).toBe(`${(36 * 1000) / 3600} m/s`);
    expect(answer(7)).toBe(`10${NN}000 cm²`);
    expect(100 * 100).toBe(10000);
    expect(answer(8)).toBe('1 L');
  });
  it('the examples of the three cards hold', () => {
    const [volumes, grandeurs, conversions] = UNIT.lessons;
    // 4/3 × 27 = 36 ; 36π ≈ 113,1
    expect((4 * 3 ** 3) / 3).toBe(36);
    expect(Math.round(36 * Math.PI)).toBe(113);
    expect(volumes.example).toContain('36\\pi \\approx 113');
    expect(180 / 15).toBe(12);
    expect(grandeurs.example).toContain('180 \\div 15 = 12');
    expect(72000 / 3600).toBe(20);
    expect(conversions.example).toContain('= 20$ m/s');
    expect(conversions.rule).toContain('10^4');
    expect(conversions.rule).toContain('10^6');
  });
});

describe('the manipulations', () => {
  it('writes a number the French way', () => {
    expect(num(1.5)).toBe('1{,}5');
    expect(num(3200)).toBe('3\\,200');
    expect(num(90000)).toBe('90\\,000');
    expect(num(0.1666)).toBe('0{,}17');
  });
  it('the ball: ONE radius and ONE power are right, never where the board starts', () => {
    expect(POWERS).toEqual([2, 3]);
    const volumes = BALLS.map((b) => {
      const rights = [];
      for (const r of b.radii)
        for (const e of POWERS) {
          const v = ballVerdict(b, r, e);
          if (v.kind === 'right') rights.push([r, e]);
          // a wrong radius is told first, whatever the power — and which way it is wrong
          else if (r !== b.r) expect(v).toEqual({ kind: 'radius', more: r > b.r });
          else expect(v.kind).toBe('power');
        }
      expect(rights).toEqual([[b.r, 3]]);
      expect([b.radii[0], POWERS[0]], 'never the first setting').not.toEqual(rights[0]);
      expect(new Set(b.radii).size).toBe(3);
      // one radius too long, one too short — both drawn inside the board (twice the ball's radius at most)
      expect(b.radii.filter((r) => r > b.r)).toHaveLength(1);
      expect(b.radii.filter((r) => r < b.r)).toHaveLength(1);
      expect(Math.max(...b.radii) / b.r).toBeLessThanOrEqual(2);
      // the statement gives the diameter or the radius
      expect(b.say).toContain(`$${b.given === 'd' ? 2 * b.r : b.r}$ cm`);
      expect(b.say).toContain(b.given === 'd' ? 'diamètre' : 'rayon');
      // 4/3 × r³ is a whole number: the exact value is written with π
      expect(Number.isInteger(coefOf(b.r, 3))).toBe(true);
      expect(ballOf(b.r, 3)).toBeCloseTo((4 / 3) * Math.PI * b.r * b.r * b.r, 9);
      return [coefOf(b.r, 3), Math.round(ballOf(b.r, 3))];
    });
    // 4/3 × 216 = 288, 288π ≈ 904,8 ; 4/3 × 27 = 36, 36π ≈ 113,1
    expect(volumes).toEqual([
      [288, 905],
      [36, 113],
    ]);
    expect(new Set(BALLS.map((b) => b.given)).size).toBe(2);
  });
  it('the units of a calculation, worked as fractions', () => {
    expect(unitOf('L/min', 0, 'min')).toBe('L');
    expect(unitOf('min', 0, 'L/min')).toBe('L');
    expect(unitOf('L/min', 1, 'min')).toBe('L/min²');
    expect(unitOf('min', 1, 'L/min')).toBe('min²/L');
    expect(unitOf('km', 1, 'km/h')).toBe('h');
    expect(unitOf('km/h', 1, 'km')).toBe('1/h');
    expect(unitOf('km/h', 0, 'km')).toBe('km²/h');
    expect(unitOf('g', 1, 'cm³')).toBe('g/cm³');
    expect(unitOf('cm³', 1, 'g')).toBe('cm³/g');
    expect(unitOf('cm³', 0, 'g')).toBe('cm³·g');
  });
  it('a calculation: the unit asked is reached by ONE operation, never where the board starts', () => {
    const answers = QUESTS.map((q) => {
      const rights = [];
      const units = new Set();
      for (const op of [0, 1])
        for (const swap of [false, true]) {
          const v = questVerdict(q, op, swap);
          const [a, b] = orderOf(q, swap);
          if (v.kind === 'right') rights.push({ op, swap, value: valueOf(a, op, b) });
          else {
            expect(v.unit, q.say).not.toBe(q.unit);
            units.add(v.unit);
          }
        }
      // a product is right in both orders, a quotient in one
      expect(rights.length).toBe(rights[0].op === 0 ? 2 : 1);
      expect(new Set(rights.map((r) => r.value)).size).toBe(1);
      expect(questVerdict(q, q.start.op, q.start.swap).kind, 'never the first setting').toBe('unit');
      for (const m of [q.x, q.y]) expect(q.say).toContain(`$${num(m.v)}$ ${m.u}`);
      return [rights[0].value, q.unit, units.size];
    });
    // 12 × 15 ; 45 ÷ 18 ; 3 200 ÷ 400 — and how many units the wrong calculations of each write: L/min² and min²/L ;
    // km²/h (the product, in both orders) and 1/h ; cm³/g, cm³·g and g·cm³ (a product is written in HIS order)
    expect(answers).toEqual([
      [180, 'L', 2],
      [2.5, 'h', 2],
      [8, 'g/cm³', 3],
    ]);
    // one product, two quotients — one of them needs the two measures exchanged AND the operation changed
    expect(QUESTS.map((q) => unitOf(q.x.u, 0, q.y.u) === q.unit)).toEqual([true, false, false]);
  });
  it('a rate in another unit: ONE setting of each conversion is right, never both at the start', () => {
    const answers = CHAINS.map((c) => {
      const rights = [];
      for (const top of c.tops)
        for (const bottom of c.bottoms) {
          const v = chainVerdict(c, top, bottom);
          if (v.kind === 'right') rights.push([top, bottom]);
          // a wrong upper measure is told first, whatever the duration
          else expect(v.kind).toBe(top !== c.k ? 'top' : 'bottom');
        }
      expect(rights).toEqual([[c.k, c.f]]);
      expect(chainVerdict(c, c.tops[0], c.bottoms[c.startB]).kind, 'never the first setting').not.toBe('right');
      expect(new Set(c.tops).size).toBe(3);
      expect(new Set(c.bottoms).size).toBe(3);
      expect(c.say).toContain(`$${c.v}$ ${c.from.join('/')}`);
      expect(c.say).toContain(c.to.join('/'));
      return chainOf(c, c.k, c.f);
    });
    // 90 000 ÷ 3 600 ; 6 000 ÷ 60
    expect(answers).toEqual([25, 100]);
    // the factors, by hand: a kilometre is 1 000 m, a cubic metre 1 000 L, an hour 3 600 s or 60 min
    expect(CHAINS.map((c) => [c.k, c.f])).toEqual([
      [1000, 60 * 60],
      [10 ** 3, 60],
    ]);
    // in both rounds the upper measure starts wrong; in the first one the duration too
    expect(CHAINS.map((c) => c.tops[0] === c.k)).toEqual([false, false]);
    expect(CHAINS[0].bottoms[CHAINS[0].startB]).not.toBe(CHAINS[0].f);
  });
  it('each board draws its first state: the formula line on top, his keys, no answer shown', () => {
    const html = (Manip) => renderToString(createElement(Manip, { tell: () => {}, win: () => {}, theme: 'light' }));
    const [ball, quest, chain] = UNIT.lessons.map((l) => html(l.Manip));
    expect(ball).toContain('data-gv-board="ball"');
    expect(ball).toContain(`data-gv-r="${BALLS[0].radii[0]}"`);
    expect(ball).toContain('data-gv-e="2"');
    expect(quest).toContain('data-gv-board="quest"');
    expect(quest).toContain(`data-gv-op="${QUESTS[0].start.op}"`);
    expect(quest).toContain('data-gv-swap="0"');
    expect(quest, 'the result shows a question mark, not its value').toContain('>?</text>');
    expect(chain).toContain('data-gv-board="chain"');
    expect(chain).toContain(`data-gv-top="${CHAINS[0].tops[0]}"`);
    expect(chain).toContain(`data-gv-bottom="${CHAINS[0].bottoms[0]}"`);
    for (const h of [ball, quest, chain]) {
      expect((h.match(/data-gv-key=/g) || []).length).toBe(3);
      expect(h).toContain('gv-sign');
      expect(h.indexOf('gv-sign')).toBeLessThan(h.indexOf('vb-keys'));
      expect(h).toContain('data-gv-verdict=""');
      expect(h).not.toContain('is-ok');
    }
  });
  it('the pictures of the solved exercises follow the lines written', () => {
    const lit = (h) => (h.match(/gv-solid is-lit/g) || []).length;
    const notes = (h) => [...h.matchAll(/data-gv-note="(\w+)"/g)].map((m) => m[1]);
    const tank = (shown) => renderToString(createElement(TankPicture, { shown }));
    expect([0, 1, 2, 3, 4].map((n) => lit(tank(n)))).toEqual([0, 1, 2, 2, 2]);
    expect([0, 1, 2, 3, 4].map((n) => notes(tank(n)).sort())).toEqual([
      [],
      ['cyl'],
      ['cyl', 'dome'],
      ['all', 'cyl', 'dome'],
      ['all', 'cyl', 'dome', 'time'],
    ]);
    expect(tank(1)).toContain('>90π dm³<');
    expect(tank(2)).toContain('>18π dm³<');
    expect(tank(3)).toContain('>en tout ≈ 339 L<');
    expect(tank(4)).toContain('>vide en ≈ 23 min<');
    const train = (shown) => renderToString(createElement(TrainPicture, { shown }));
    expect([0, 1, 2, 3, 4].map((n) => lit(train(n)))).toEqual([0, 0, 0, 0, 1]);
    expect([0, 1, 2, 3, 4].map((n) => notes(train(n)))).toEqual([
      [],
      ['time'],
      ['time', 'kmh'],
      ['time', 'kmh', 'ms'],
      ['time', 'kmh', 'ms', 'tunnel'],
    ]);
    expect(train(1)).toContain('>en 1,5 h<');
    expect(train(2)).toContain('>180 km/h<');
    expect(train(3)).toContain('>50 m/s<');
    expect(train(4)).toContain('>traversé en 40 s<');
    // the whole figure stays inside its box (520 × 230)
    for (const h of [tank(4), train(4)]) {
      const xs = [...h.matchAll(/ x[12]?="([\d.]+)"/g)].map((m) => Number(m[1]));
      expect(Math.max(...xs)).toBeLessThan(520);
    }
  });
});
