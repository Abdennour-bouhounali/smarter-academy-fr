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
import { chainRead, coefRead, labGraph, lineRead, signedTyped } from './labs';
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
  it('a typed number may carry a sign', () => {
    expect(signedTyped('−30')).toBe(-30);
    expect(signedTyped('-30')).toBe(-30);
    expect(signedTyped('0,96')).toBe(0.96);
    expect(signedTyped('abc')).toBe(null);
    expect(signedTyped('')).toBe(null);
  });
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
  it('the line lab’s frame is orthonormal and stays inside its panel', () => {
    const G = labGraph();
    expect(G.px(1) - G.px(0)).toBe(G.py(0) - G.py(1));
    expect(G.bounds.x0).toBeGreaterThanOrEqual(0);
    expect(G.bounds.y0).toBeGreaterThanOrEqual(0);
    expect(G.bounds.x1).toBeLessThanOrEqual(300);
    expect(G.bounds.y1).toBeLessThanOrEqual(286); // the legend's line is under it, the panel is 304 high
  });
});
