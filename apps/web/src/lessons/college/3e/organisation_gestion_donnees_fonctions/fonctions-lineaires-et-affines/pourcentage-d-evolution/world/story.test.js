// The story of « Les affiches du vernissage »: playable by kit2d, its numbers re-computed in whole numbers, its voice clean.
import { describe, expect, it } from 'vitest';
import { storyErrors } from '../../../../../../common/gameworld/kit2d/world2d';
import {
  DECK,
  backToStart,
  chainOf,
  coefOf,
  counterVerdict,
  gabaritVerdict,
  printOf,
} from '../../../../../../common/gameworld/affichesDuVernissage/maths';
import { STORY } from './story';
import { spoken } from './voice';

const place = (id) => STORY.places.find((p) => p.id === id);
const holes = (copy) =>
  copy.lines
    .join(' ')
    .replace(/[\u00a0\u202f]/g, ' ')
    .match(/\[\[[^\]]*\]\]/g);

describe('the story', () => {
  it('holds everything a kit2d world needs', () => {
    expect(storyErrors(STORY)).toEqual([]);
  });
  it('the opening problem: 20 × 1,2 = 24 ; 24 × 0,8 = 19,2 — less than 20 €, a fall of 4 %', () => {
    expect((20 * coefOf(20)) / 100).toBe(24);
    expect((24 * coefOf(-20)) / 100).toBe(19.2);
    expect(chainOf(20, -20)).toBe(9600);
    expect(STORY.hook.right).toBe('less');
    expect(holes(STORY.hook.problem)).toEqual([
      '[[1,2]]',
      '[[24]]',
      '[[0,8]]',
      '[[19,2]]',
      '[[0,96]]',
      '[[moins de 20 €|20 €, comme avant|plus de 20 €]]',
      '[[4]]',
    ]);
  });
  it('a check-up or last-round question never lists its right answer among the wrong ones', () => {
    for (const q of [...STORY.check.questions, ...STORY.rush.questions]) {
      expect(q.wrong.map(([t]) => t)).not.toContain(q.right);
      expect(q.wrong).toHaveLength(2);
    }
    for (const s of STORY.rush.sort) expect(s.choices.filter((c) => c.right)).toHaveLength(1);
  });
  it('three places — the starting value and the reading of a percentage are beats of the print shop', () => {
    expect(STORY.places.map((p) => [p.id, p.key, p.module])).toEqual([
      ['repro', 'hausse', 1],
      ['papeterie', 'baisse', 2],
      ['traceur', 'suite', 3],
    ]);
    expect(Object.keys(STORY.windows)).toEqual(['hausse', 'baisse', 'suite', 'taux']);
    for (const w of Object.values(STORY.windows)) expect(['line', 'chain', 'read']).toContain(w.lab.kind);
  });
  it('the copy room: every order is built with whole bands, every width is a whole number of cm', () => {
    const S = place('repro').set;
    for (const o of S.orders) {
      expect(o.t % 10).toBe(0);
      expect(gabaritVerdict(true, o.t / 10, o.t)).toBe('ok');
      expect(Number.isInteger((o.photo * coefOf(o.t)) / 100)).toBe(true);
    }
    expect((50 * 120) / 100).toBe(60);
    expect((40 * 130) / 100).toBe(52);
    // the wall: three points of x ↦ 1,2x, all inside the frame 0–80
    for (const x of S.wall.photos) {
      const y = (x * coefOf(S.wall.t)) / 100;
      expect(Number.isInteger(y)).toBe(true);
      expect(y).toBeLessThanOrEqual(80);
    }
    // a predicted order is never built with whole bands: the coefficient must be thought
    for (const o of S.predict) expect(o.t % 10).not.toBe(0);
    expect(((S.reverse.copy - S.reverse.photo) * 100) / S.reverse.photo).toBe(26);
    const [a, b] = S.trap.photos;
    expect([(S.trap.plus * 100) / a, (S.trap.plus * 100) / b]).toEqual([40, 20]);
    expect(coefOf(S.jade.t)).toBe(105);
    expect(S.jade.wrote).toBe(150);
    expect(holes(S.copy).length).toBeGreaterThanOrEqual(3);
  });
  it('the stationer’s: ten pieces make the price, the discount is a whole number of pieces', () => {
    const S = place('papeterie').set;
    for (const o of S.orders) {
      expect(o.piece * 10).toBe(o.price);
      expect(counterVerdict(10 - o.t / 10, o.t)).toBe('ok');
    }
    expect((20 * 70) / 100).toBe(14);
    expect((50 * 80) / 100).toBe(40);
    for (const o of S.predict) expect(Number.isInteger((o.price * (100 - o.t)) / 100)).toBe(true);
    expect(((S.reverse.price - S.reverse.paid) * 100) / S.reverse.price).toBe(15);
    // « le 2e à −50 % » on two tubes of 10 €: 15 € of 20 €, −25 %
    const paid = S.trap.price + (S.trap.price * (100 - S.trap.t)) / 100;
    expect(paid).toBe(15);
    expect((paid * 100) / (S.trap.price * S.trap.n)).toBe(75);
    expect(holes(S.copy)).toEqual(['[[0,65]]', '[[39]]', '[[petit|grand]]']);
    expect((60 * 65) / 100).toBe(39);
  });
  it('the print shop: +20 % then −20 % ends at 48 cm; the deck holds ONE pair that comes back', () => {
    const S = place('traceur').set;
    expect(chainOf(...S.job1)).toBe(9600);
    expect((S.photo * 9600) / 10000).toBe(48);
    // the band removed (12 cm) is wider than the band added (10 cm): the copy sticks out by 2 cm
    expect([(S.photo * 20) / 100, (60 * 20) / 100]).toEqual([10, 12]);
    const pairs = [];
    for (const a of DECK) for (const b of DECK) if (backToStart(a, b)) pairs.push([a, b].sort((x, y) => x - y).join());
    expect([...new Set(pairs)]).toEqual(['-20,25']);
    for (const t of S.job1) expect(DECK).toContain(t);
    expect(S.predict.map((j) => chainOf(...j))).toEqual([12100, 15000, 6000, 7500]);
    for (const j of S.predict)
      expect(chainOf(...j)).not.toBe(10000 + 100 * (j[0] + j[1]) === chainOf(...j) ? -1 : 10000);
    expect(printOf(48, S.frame.t, S.frame.width).verdict).toBe('fits');
    expect(printOf(45, S.frame.t, S.frame.width).verdict).toBe('short');
    expect(chainOf(...S.swap)).toBe(chainOf(...S.job1));
    expect(chainOf(S.theo.a, S.theo.b)).toBe(10350);
    expect(holes(S.copy)).toEqual(['[[0,8]]', '[[0,92]]', '[[368]]', '[[diminution|augmentation]]', '[[8]]']);
    expect(chainOf(15, -20)).toBe(9200);
    expect((400 * 9200) / 10000).toBe(368);
  });
  it('the last round: every right answer is the computed one', () => {
    const right = STORY.rush.questions.map((q) => q.right);
    expect(right[0]).toBe('1,35');
    expect(right[1]).toBe('0,85');
    expect(chainOf(10, 10)).toBe(12100);
    expect(right[2]).toBe('1,21');
    expect(printOf(48, 25, 60).verdict).toBe('fits');
    expect(right[3]).toContain('48');
    expect(right[4]).toContain('12');
    // the sort: +20/−20 a fall, +25/−20 a return, −50/+50 a fall
    expect([chainOf(20, -20) < 10000, chainOf(25, -20) === 10000, chainOf(-50, 50) < 10000]).toEqual([
      true,
      true,
      true,
    ]);
  });
  it('French typography: a narrow no-break space before ? ! ; and a no-break space before : in every sentence', () => {
    const walk = (v, path) => {
      if (typeof v === 'string') {
        const out = v.replace(/\$[^$]*\$/g, '');
        expect(out, path).not.toMatch(/ [?!;:]/);
        expect(out, path).not.toMatch(/«[^\u00a0]|[^\u00a0]»/);
      } else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${path}[${i}]`));
      else if (v && typeof v === 'object' && path !== '.voice')
        Object.entries(v).forEach(([k, x]) => walk(x, `${path}.${k}`));
    };
    walk({ ...STORY, voice: null }, '');
  });
});

describe('the voice', () => {
  const lines = Object.entries(STORY.voice.lines);
  it('every fixed sentence is voiced, read aloud without a formula sign', () => {
    expect(lines.length).toBeGreaterThan(100);
    for (const [id, l] of lines) {
      expect(l.say, id).toBeTruthy();
      expect(l.say, id).not.toMatch(/[$\\{}]|TODO|undefined/);
    }
  });
  it('a sentence the places say is a line of the voice, word for word', () => {
    const screens = new Set(lines.map(([, l]) => l.screen));
    const T = STORY.talk;
    for (const s of [
      T.repro.hello,
      T.repro.named,
      T.papeterie.order1,
      T.papeterie.named,
      T.traceur.ran1,
      T.traceur.named,
    ])
      expect(screens.has(s), s).toBe(true);
  });
  it('a formula is read the way it is said', () => {
    expect(spoken('$20\\,\\%$')).toBe('20 pour cent');
    expect(spoken('$1{,}2 \\times 0{,}8 = 0{,}96$')).toBe('1,2 fois 0,8 égale 0,96');
    expect(spoken('$+20\\,\\%$ puis $-20\\,\\%$')).toBe('plus 20 pour cent puis moins 20 pour cent');
    expect(spoken('Mme Leroy : « 14 €, merci ! »')).toBe('Madame Leroy: 14 euros, merci!');
  });
});
