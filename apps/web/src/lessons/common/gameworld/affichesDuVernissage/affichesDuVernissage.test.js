// « Les affiches du vernissage »: the pure parts of its arithmetic, drawings, places and labs.
import { describe, expect, it } from 'vitest';
import { graph } from '../kit2d/graph';
import { hook, zero, person } from './art';
import {
  DECK,
  afterOf,
  backToStart,
  chainOf,
  coefOf,
  counterVerdict,
  dec,
  decTex,
  gabaritOf,
  gabaritVerdict,
  hundredthsOf,
  printOf,
  rateOf,
  signedTex,
  tenThousandthsOf,
} from './maths';
import { benchOf, chainRead, coefRead, coverOf, frameOf, lineRead } from './labs';
import { proveBench } from '../../../../test/benchProof';
import * as repro from './places/repro';
import * as papeterie from './places/papeterie';
import * as traceur from './places/traceur';

describe('the arithmetic of an evolution, in whole numbers', () => {
  it('a multiplier is counted in hundredths, a chain in ten-thousandths', () => {
    expect(coefOf(20)).toBe(120);
    expect(coefOf(-30)).toBe(70);
    expect(rateOf(135)).toBe(35);
    expect(afterOf(50, 20)).toBe(60);
    expect(chainOf(20, -20)).toBe(9600);
    expect(chainOf(25, -20)).toBe(10000);
    expect(chainOf(15, -10)).toBe(10350);
  });
  it('a typed multiplier is read exactly, or refused', () => {
    expect(hundredthsOf(1.2)).toBe(120);
    expect(hundredthsOf(1.05)).toBe(105);
    expect(hundredthsOf(0.7)).toBe(70);
    expect(hundredthsOf(1.035)).toBe(null);
    expect(tenThousandthsOf(1.035)).toBe(10350);
    expect(tenThousandthsOf(0.96)).toBe(9600);
    expect(hundredthsOf(null)).toBe(null);
  });
  it('a whole number of 10⁻ᵖ is written in French', () => {
    expect(dec(9600, 4)).toBe('0,96');
    expect(dec(120, 2)).toBe('1,2');
    expect(dec(10350, 4)).toBe('1,035');
    expect(dec(100, 2)).toBe('1');
    expect(dec(5625, 2)).toBe('56,25');
    expect(decTex(9600, 4)).toBe('0{,}96');
    expect(signedTex(-4)).toBe('-4\\,\\%');
    expect(signedTex(3.5)).toBe('+3{,}5\\,\\%');
  });
  it('the template of a copy: the whole photo, then bands of 10 %', () => {
    expect(gabaritOf(false, 3)).toBe(0);
    expect(gabaritOf(true, 2)).toBe(120);
    expect(gabaritVerdict(false, 2, 20)).toBe('empty');
    expect(gabaritVerdict(true, 2, 20)).toBe('ok');
    expect(gabaritVerdict(true, 3, 20)).toBe('bands');
    expect(gabaritVerdict(true, 0, 20)).toBe('bands');
  });
  it('the counter: what stays is paid; leaving the discount is told apart', () => {
    expect(counterVerdict(7, 30)).toBe('ok');
    expect(counterVerdict(3, 30)).toBe('part');
    expect(counterVerdict(8, 30)).toBe('other');
    expect(counterVerdict(5, 50)).toBe('ok'); // the two readings meet: the right one wins
  });
  it('the deck: one pair only brings the poster back', () => {
    expect(backToStart(25, -20)).toBe(true);
    expect(backToStart(-20, 25)).toBe(true);
    expect(backToStart(20, -20)).toBe(false);
    expect(DECK.filter((a) => DECK.some((b) => backToStart(a, b))).sort((x, y) => x - y)).toEqual([-20, 25]);
  });
  it('a photo printed at +25 % against a frame of 60 cm: no float decides', () => {
    expect(printOf(48, 25, 60)).toEqual({ cm: 60, verdict: 'fits' });
    expect(printOf(45, 25, 60)).toEqual({ cm: 56.25, verdict: 'short' });
    expect(printOf(75, 25, 60).verdict).toBe('long');
    expect(printOf(47.9, 25, 60).verdict).toBe('short');
    expect(printOf(48.1, 25, 60).verdict).toBe('long');
  });
});

describe('art', () => {
  it('Zéro is on foot, the poster tube on his back', () => {
    expect(zero()).toContain('av-zero');
    expect(person(0, 0, { name: 'Nour' })).toContain('Nour');
  });
  it('the opening question shows the situation, never its answer', () => {
    const svg = hook();
    expect(svg).toContain('20 €');
    expect(svg).toContain('+20 %');
    expect(svg).toContain('−20 %');
    // what is WRITTEN on the picture (its text nodes), not its coordinates
    const written = [...svg.matchAll(/>([^<>]+)</g)].map((m) => m[1].trim()).filter(Boolean);
    expect(written).toEqual(['Notre quartier', '20 €', 'cette année', '+20 %', 'vernissage', '−20 %', '? €']);
  });
});

describe('the places’ geometry', () => {
  it('the copy room: the photo and its copy share ONE ruler, 4,5 px per percent, inside the scene', () => {
    expect(repro.xOf(0)).toBe(60);
    expect(repro.xOf(100) - repro.xOf(0)).toBe(450);
    expect(repro.xOf(repro.MAX)).toBeLessThanOrEqual(960);
  });
  it('the wall of prints is ORTHONORMAL and near-square: 6 px for 1 cm both ways, 0 to 80 cm', () => {
    const G = graph({ ...repro.WALL, xLabel: 'photo (cm)', yLabel: 'copie (cm)', id: '-t' });
    expect(G.px(10) - G.px(0)).toBe(60);
    expect(G.py(0) - G.py(10)).toBe(60);
    expect(repro.WALL.xMax).toBe(repro.WALL.yMax);
    expect(G.bounds.x0).toBeGreaterThanOrEqual(0);
    expect(G.bounds.y0).toBeGreaterThanOrEqual(0);
    expect(G.bounds.x1).toBeLessThanOrEqual(960);
    expect(G.bounds.y1).toBeLessThanOrEqual(712);
    // the three prints at +20 % are aligned with the origin: 60/50 = 36/30 = 48/40
    expect([60 * 30, 60 * 40]).toEqual([36 * 50, 48 * 50]);
  });
  it('the stationer’s: ten pieces under a bar of percent, the cash box inside the scene', () => {
    expect(papeterie.xOf(100) - papeterie.xOf(0)).toBe(10 * papeterie.STEP);
    expect(papeterie.xOf(100)).toBeLessThanOrEqual(960);
    expect(papeterie.BOX.y + papeterie.BOX.h).toBeLessThanOrEqual(712);
  });
  it('the print shop: the ruler counts in percent of the STARTING photo; slots and cards never overlap', () => {
    expect(traceur.xOf(100) - traceur.xOf(0)).toBe(400);
    expect(traceur.xOf(traceur.MAX)).toBeLessThanOrEqual(960);
    expect(traceur.cardX(0) - 27).toBeGreaterThan(traceur.SLOTS[1][0] + 36);
    expect(traceur.cardX(DECK.length - 1) + 27).toBeLessThan(840);
  });
});

describe('the fiche’s labs', () => {
  it('an evolution → its multiplier and its linear function', () => {
    expect(lineRead(20).k).toBe(120);
    expect(lineRead(20).f).toBe('x \\mapsto 1{,}2x');
    expect(lineRead(-30).tex).toContain('0{,}7');
    expect(lineRead(0).tex).toContain('rien ne change');
  });
  it('two evolutions → ONE multiplier, its evolution read against 1', () => {
    expect(chainRead(20, -20)).toMatchObject({ c: 9600, rate: -400, end: 'une diminution de 4 %' });
    expect(chainRead(25, -20).end).toBe('retour pile au départ');
    expect(chainRead(15, -10).end).toBe('une augmentation de 3,5 %');
    expect(coefRead(9600).end).toBe('une diminution de 4 %');
    expect(coefRead(10500).end).toBe('une augmentation de 5 %');
    expect(coefRead(10000).end).toBe('aucune évolution');
  });
  it('the line bench draws on ONE orthonormal frame, its grips answer in whole units', () => {
    const G = frameOf({ ox: 468, oy: 332, unit: 2.3, xMax: 100, yMax: 130, step: 10, name: 'cm' });
    expect(G.px(10) - G.px(0)).toBeCloseTo(G.py(0) - G.py(10), 9);
    expect(G.px(100)).toBeLessThanOrEqual(720);
    expect(G.py(130)).toBeGreaterThanOrEqual(0);
    const spec = benchOf({ kind: 'line', t: 20 });
    expect(spec.drag.t([22 + 1.95 * 125])).toMatchObject({ t: 25 });
    expect(spec.drag.x([G.px(40)])).toEqual({ x: 40 });
  });
  it('the pieces of the start: what stays, what is added, what leaves', () => {
    expect(coverOf(20)).toEqual({ kept: 100, added: 20, gone: 0 });
    expect(coverOf(-30)).toEqual({ kept: 70, added: 0, gone: 30 });
    for (let t = -90; t <= 100; t += 1) {
      const c = coverOf(t);
      expect(c.kept + c.added).toBe(coefOf(t));
      expect(c.kept + c.gone).toBe(100);
    }
  });
  it('every bench draws what it is given, and every challenge is won by his hand, never at the opening', () => {
    proveBench(
      benchOf({ kind: 'line', t: 20 }),
      [{ t: 25 }, { t: 100 }],
      [
        { x: 1, t: -90 },
        { x: 100, t: 100 },
        { x: 50, t: 0 },
        { t: 5, trap: true },
      ],
    );
    proveBench(
      benchOf({ kind: 'line', t: -30 }),
      [{ x: 50, t: -20 }, { t: -75 }],
      [
        { x: 100, t: -90 },
        { x: 1, t: 100 },
      ],
    );
    proveBench(
      benchOf({ kind: 'chain' }),
      [
        { a: 25, b: -20 },
        { a: 10, b: 10 },
      ],
      [
        { a: 100, b: 100 },
        { a: -90, b: -90 },
        { a: 0, b: 0 },
      ],
    );
    proveBench(
      benchOf({ kind: 'read' }),
      [{ k: 0.96 }, { k: 2 }],
      [{ k: 0.05 }, { k: 1 }, { k: 1.0351 }, { c: 9600, trap: true }],
    );
  });
  it('the read bench keeps the coefficient in ten-thousandths, typed or dragged', () => {
    const spec = benchOf({ kind: 'read' });
    const after = (p) => {
      const v = { ...spec.first, ...p };
      return { ...v, ...spec.settle(v) };
    };
    expect(after({ k: 1.0351 }).c).toBe(10351);
    expect(after({ ...after({ k: 0.96 }), ...spec.drag.k([40 + 320 * 1.2]) }).c).toBe(12000);
    expect(chainRead(10, 10).c).toBe(12100); // the second challenge, re-computed in whole numbers
    expect(DECK.filter((a) => DECK.some((b) => chainOf(a, b) === 10000))).toEqual([25, -20]);
  });
});

describe('the benches’ French typography', () => {
  const outside = (s) =>
    String(s)
      .split(/\$[^$]*\$/)
      .join('');
  it('a no-break space before « : ; ! ? » and inside « », in every sentence a bench writes', () => {
    for (const lab of [{ kind: 'line', t: 20 }, { kind: 'line', t: -30 }, { kind: 'chain' }, { kind: 'read' }]) {
      const spec = benchOf(lab);
      const states = [spec.first, ...spec.cases.map((c) => (typeof c.set === 'function' ? c.set(spec.first) : c.set))];
      const said = states.flatMap((s) => {
        const v = { ...spec.first, ...s };
        return spec.draw({ ...v, ...(spec.settle?.(v) ?? {}) }).lines;
      });
      for (const s of [spec.tag, ...spec.quests.map((q) => q.ask), ...spec.cases.map((c) => c.label), ...said])
        expect(outside(s), s).not.toMatch(/ [:;!?»]|« /);
    }
  });
});
