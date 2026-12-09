// The story of « Une semaine à la neige »: playable by kit2d, its numbers re-computed, its windows in order, its voice clean.
import { describe, expect, it } from 'vitest';
import { NIGHT, PARK, ballAt, priceOf, runBack, snowAt } from '../../../../../../common/gameworld/snowWeek/field';
import { holesOf } from '../../../../../../common/gameworld/kit2d/copy';
import { storyErrors } from '../../../../../../common/gameworld/kit2d/world2d';
import { BALL, RENT, SNOW, STORY } from './story';
import { spoken } from './voice';

const place = (id) => STORY.places.find((p) => p.id === id);
const near = (a, b) => Math.abs(a - b) < 1e-9;
// an oracle of its own: the till, the snowball, the snow — computed again here
const f = (x) => 7 * x + 4;
const back = (p) => (p - 4) / 7;
const h = (F, x) => F.k * (x + (F.p ?? 0)) * (F.r - x);
const d = (x) => 0.5 * x + 3;
/** The antecedents of 0 by k(x + p)(r − x): the two numbers that cancel a factor. */
const zeros = (F) => [0 - (F.p ?? 0), F.r].sort((a, b) => a - b);

describe('the story', () => {
  it('holds everything a kit2d world needs', () => {
    expect(storyErrors(STORY)).toEqual([]);
  });
  it('three places in the order of the windows, one learning point each', () => {
    expect(STORY.places.map((p) => p.id)).toEqual(['location', 'catapulte', 'chalet']);
    expect(STORY.places.map((p) => p.module)).toEqual([1, 2, 3]);
    expect(Object.keys(STORY.windows)).toEqual(['remonter', 'produit', 'verifier']);
    expect(STORY.places.map((p) => p.key)).toEqual(['remonter', 'produit', 'verifier']);
    for (const p of STORY.places) expect(p.name.length, p.name).toBeLessThanOrEqual(14);
  });
  it('the world draws with the same functions as the oracle', () => {
    for (let x = 0; x <= 12; x += 0.5) {
      expect(priceOf(RENT, x)).toBe(f(x));
      expect(near(ballAt(BALL, x), h(BALL, x))).toBe(true);
      expect(snowAt(SNOW, x)).toBe(d(x));
    }
  });
  it('the opening problem: 39 € is 5 days, proved by 7x + 4 = 39', () => {
    expect(back(39)).toBe(5);
    expect(f(5)).toBe(39);
    expect(STORY.hook.right).toBe('five');
    expect(holesOf(STORY.hook.problem)).toEqual(['39', '35', '5', '5 jours']);
  });
  it('a check-up or last-round question never lists its right answer among the wrong ones', () => {
    for (const q of [...STORY.check.questions, ...STORY.rush.questions]) {
      expect(q.wrong.map(([t]) => t)).not.toContain(q.right);
      expect(q.wrong).toHaveLength(2);
      expect(STORY.check.topics[q.topic] ?? STORY.windows[q.key], q.q).toBeTruthy();
    }
    expect(STORY.check.questions).toHaveLength(6);
    expect(STORY.rush.questions).toHaveLength(5);
    // their numbers, computed again
    expect([12 - 5, 21 / 3, (9 + 1) / 2, 12 - 2]).toEqual([7, 7, 5, 10]);
    expect([28 / 4, (29 - 8) / 3, 2 * 4 + 5]).toEqual([7, 7, 13]);
    expect([(32 - 4) / 7, 0.5 * 4.5 + 3, (30 - 4) / 7]).toEqual([4, 5.25, 26 / 7]);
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
    expect(lists.length).toBeGreaterThanOrEqual(12);
    for (const l of lists) {
      expect(l.filter((o) => o.right)).toHaveLength(1);
      for (const o of l.filter((x) => !x.right)) expect(o.why, o.text).toBeTruthy();
      for (const o of l) if (o.family) expect(STORY.families[o.family], o.family).toBeTruthy();
    }
  });
  it('the rental: 3 days cost 25 €; the receipt of 46 € goes back to 6 days only through − 4 then ÷ 7', () => {
    const S = place('location').set;
    expect(f(S.demo)).toBe(25);
    expect(back(S.receipt)).toBe(6);
    const tile = (id) => S.tiles.find((t) => t.id === id);
    expect(runBack(S.receipt, [tile('m4'), tile('d7')])).toBe(6);
    // every other pair of tiles misses 6
    for (const a of S.tiles)
      for (const b of S.tiles)
        if (!(a.id === 'm4' && b.id === 'd7')) expect(near(runBack(S.receipt, [a, b]), 6), a.id + b.id).toBe(false);
    for (const p of S.predict) expect(Number.isInteger(back(p)) && back(p) > 0, String(p)).toBe(true);
    expect(S.predict.map(back)).toEqual([8, 3, 10]);
    expect(Number.isInteger(back(S.fake))).toBe(false);
    expect([f(3), f(4)]).not.toContain(S.fake);
    expect(Math.round(S.hugo.price / 7)).toBe(S.hugo.says);
    expect(f(S.hugo.says)).not.toBe(S.hugo.price);
    expect(holesOf(S.copy)).toEqual(['48', '8', '8']);
    expect(6 * 8 - 5).toBe(43);
  });
  it('the catapult: the ball is at 0 m at 0 and 6 only; the predictions land on whole metres; the hill cancels at −2', () => {
    const S = place('catapulte').set;
    expect(zeros(S.ball)).toEqual([0, 6]);
    for (let x = 0; x <= 9; x += 0.5) expect(near(h(S.ball, x), 0), String(x)).toBe([0, 6].includes(x));
    for (const F of S.predict) {
      expect(Number.isInteger(F.r)).toBe(true);
      expect(h(F, F.r)).toBe(0);
      expect(F.r).toBeLessThanOrEqual(PARK.xMax);
    }
    expect(zeros(S.hill)).toEqual([-2, 4]);
    expect(h(S.hill, 0)).toBe(4); // thrown from the top of the 4 m hill
    // every throw fits under the park's grid
    for (const F of [S.ball, ...S.predict, S.hill])
      for (let x = 0; x <= F.r; x += 0.25) expect(h(F, x)).toBeLessThanOrEqual(PARK.yMax);
    expect(S.hugo.says).toBe(6);
    expect(holesOf(S.copy)).toEqual(['4', '-3', '-3']);
    expect([(4 - 4) * (2 * 4 + 6), (2 * -3 + 6) * (-3 - 4)]).toEqual([0, -0]);
  });
  it('the chalet: Tom’s reading is exact, Lina’s only approximate (6,4 h exactly), Hugo’s not checked', () => {
    const S = place('chalet').set;
    expect(d(S.tom.read)).toBe(S.tom.y);
    expect(d(S.lina.read)).toBe(6.25);
    expect(d(S.lina.read)).not.toBe(S.lina.y);
    expect(near((S.lina.y - 3) / 0.5, 6.4)).toBe(true);
    expect(S.predict.map((y) => (y - 3) / 0.5)).toEqual([10, 4]);
    expect(d(S.hugo.read)).toBe(7.5);
    expect(d(12)).toBeLessThanOrEqual(NIGHT.yMax);
    expect(holesOf(S.copy)).toEqual(['19', 'exacte', '14', 'n’est qu’une valeur approchée']);
    expect([2 * 6 + 7, 2 * 3.5 + 7]).toEqual([19, 14]);
  });
  it('the windows’ examples are the story’s own numbers; each lab is one the world draws', () => {
    expect((29 - 8) / 3).toBe(7);
    expect([5 - 5, -3 + 3]).toEqual([0, 0]);
    expect(2 * 6 + 7).toBe(19);
    expect(0.5 * 9 + 3).toBe(7.5);
    for (const w of Object.values(STORY.windows)) expect(['rent', 'zero', 'check']).toContain(w.lab.kind);
  });
  it('every formula of the story is KaTeX: no bare f(x) or « = » outside the dollars', () => {
    const texts = [];
    const walk = (v) => {
      if (typeof v === 'string') texts.push(v);
      else if (typeof v === 'function') texts.push(String(v(2, 3, 4)));
      else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => k !== 'formula' && walk(x));
    };
    walk({ ...STORY, voice: null });
    for (const t of texts) {
      const plain = t.split(/\$[^$]*\$/).join(' ');
      expect(plain, t).not.toMatch(/\b[a-z]\((x|t|\d+)\)|\d\s*[=×÷]\s*\d|\\[a-z]+/);
      expect(t.split('$').length % 2, t).toBe(1);
    }
  });
  it('never the word « faux »', () => {
    expect(/\bfaux\b|\bfausse\b/i.test(JSON.stringify({ ...STORY, voice: null }))).toBe(false);
  });
});

describe('the voice', () => {
  const lines = Object.entries(STORY.voice.lines);
  it('every fixed sentence is voiced, read aloud without a formula sign', () => {
    expect(lines.length).toBeGreaterThan(60);
    for (const [id, l] of lines) {
      expect(l.say, id).toBeTruthy();
      expect(l.say, id).not.toMatch(/[$\\{}=<>+×÷−€&_]|TODO|undefined|\d-\d|mètresètres/);
      expect(l.screen, id).toBeTruthy();
    }
  });
  it('a formula is read the way it is said', () => {
    expect(spoken('$f(x) = 7x + 4$')).toBe('f de x égale 7 x plus 4');
    expect(spoken('$h(x) = 0{,}5x(6 - x)$')).toBe('h de x égale 0,5 x fois parenthèse 6 moins x');
    expect(spoken('$(x - 5)(x + 3) = 0$')).toBe('parenthèse x moins 5, fois parenthèse x plus 3, égale 0');
    expect(spoken('$x = \\frac{26}{7}$')).toBe('x égale 26 sur 7');
    expect(spoken('$46 \\div 7$, environ $6{,}6$')).toBe('46 divisé par 7, environ 6,6');
    expect(spoken('39 €, 7 cm au bout de 8 h, à 4 m de haut')).toBe(
      '39 euros, 7 centimètres au bout de 8 heures, à 4 mètres de haut',
    );
    expect(spoken('à 1 m, 1 h')).toBe('à 1 mètre, 1 heure');
    expect(spoken('la neige m’a surpris')).toBe('la neige m’a surpris');
    expect(spoken('le nombre LU qu’on DONNE')).toBe('le nombre lu qu’on donne');
  });
});
