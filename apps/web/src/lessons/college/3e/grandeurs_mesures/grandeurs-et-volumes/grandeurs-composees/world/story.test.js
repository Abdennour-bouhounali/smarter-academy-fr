// The story of « Les jeunes sapeurs-pompiers »: playable by kit2d, its numbers re-computed by an oracle of its own,
// its windows in order, its numbers apart from the chapter's other stories and from the bank, its voice clean.
import { describe, expect, it } from 'vitest';
import { collisions, readBank, storiesOf } from '../../../../../../common/gameworld/kit/authoring/test/bank';
import { holesOf } from '../../../../../../common/gameworld/kit2d/copy';
import { storyErrors } from '../../../../../../common/gameworld/kit2d/world2d';
import { CITERNE_SET, ECHELLE_SET, HOOK, STORY, TABLEAU_SET, TRAY_UNITS } from './story';
import { spoken } from './voice';

const ID = 'grandeurs-composees';
const place = (id) => STORY.places.find((p) => p.id === id);
const right = (list) => list.filter((c) => c.right).map((c) => c.text);
const eq = (a, b) => Math.abs(a - b) < 1e-9;
// an oracle of its own: a quotient found by counting — how many times `part` fits in `whole`, by adding it up
const fits = (whole, part) => {
  let n = 0;
  let s = 0;
  while (s < whole - 1e-9) {
    s += part;
    n += 1;
  }
  return eq(s, whole) ? n : null;
};
// the piece for ONE unit: the hundredth that, repeated n times, gives the measure (tried from 0,01 up)
const piece = (whole, n) => {
  for (let i = 1; i <= 100000; i += 1) if (eq((i / 100) * n, whole)) return i / 100;
  return null;
};
// units by hand: a unit is a bag of symbols with signs; × adds, ÷ takes away
const bag = (u) => {
  const out = {};
  const [up, down = ''] = u.split('/');
  for (const s of up.split('·').filter(Boolean)) out[s] = (out[s] ?? 0) + 1;
  for (const s of down.split('·').filter(Boolean)) out[s] = (out[s] ?? 0) - 1;
  return out;
};
const unitBy = (ua, op, ub) => {
  const a = bag(ua);
  for (const [s, e] of Object.entries(bag(ub))) a[s] = (a[s] ?? 0) + (op === '×' ? e : -e);
  const up = Object.entries(a)
    .filter(([, e]) => e > 0)
    .map(([s, e]) => (e === 2 ? `${s}²` : s));
  const down = Object.entries(a)
    .filter(([, e]) => e < 0)
    .map(([s]) => s);
  return down.length ? `${up.join('·') || '1'}/${down.join('·')}` : up.join('·');
};

describe('the story', () => {
  it('holds everything a kit2d world needs', () => {
    expect(storyErrors(STORY)).toEqual([]);
  });
  it('three places, three windows in the order of the pack’s coach', () => {
    expect(STORY.places.map((p) => p.id)).toEqual(['echelle', 'citerne', 'tableau']);
    expect(STORY.places.map((p) => p.module)).toEqual([1, 2, 3]);
    expect(Object.keys(STORY.windows)).toEqual(['composee', 'mesure', 'unites']);
    expect(STORY.places.map((p) => p.key)).toEqual(['composee', 'mesure', 'unites']);
    for (const p of STORY.places) expect(p.name.length, p.name).toBeLessThanOrEqual(20);
  });
  it('the opening question: 1 200 L in 3 min is 400 L/min, then 3 200 L last 8 minutes', () => {
    const rate = piece(HOOK.poured, HOOK.t);
    expect(rate).toBe(400);
    expect(fits(HOOK.tank, rate)).toBe(8);
    // the wrong answers: « 5 minutes » takes the 1 200 L away first, (3 200 − 1 200) ÷ 400; « 2,7 » divides the volumes
    expect(fits(HOOK.tank - HOOK.poured, rate)).toBe(5);
    expect(Math.round((HOOK.tank / HOOK.poured) * 10) / 10).toBe(2.7);
    expect(STORY.hook.right).toBe('huit');
    expect(holesOf(STORY.hook.problem)).toEqual(['400', '400', '8', 'min', '8']);
  });
  it('the ladder, the lance, the sand: ONE piece repeated gives the measure', () => {
    const S = place('echelle').set;
    expect(S.test).toEqual(ECHELLE_SET.test);
    expect(piece(S.test.h, S.test.t)).toBe(S.climb);
    expect(piece(S.hose.v, S.hose.t)).toBe(150);
    expect(S.hose.v).toBeLessThanOrEqual(S.hose.cap);
    expect(piece(S.sand.m, S.sand.v)).toBe(1.6);
    expect(piece(S.water.m, S.water.v)).toBe(1);
    // the pieces snap: 1,5 on halves, 150 on tens, 1,6 on tenths
    expect(eq((S.climb * 2) % 1, 0)).toBe(true);
    expect(150 % 10).toBe(0);
    // the predictions: each piece and its compound unit; a piece above 1 and one below 1
    expect(S.predict.map((c) => piece(c.total, c.n))).toEqual([0.75, 250, 5, 2.4]);
    expect(S.predict.map((c) => c.compound)).toEqual(S.predict.map((c) => `${c.unit}/${c.per}`));
    // the reverse: of the three slips, only 560 L in 4 min gives 140 L/min
    expect(S.reverse.slips.filter((v) => piece(v, S.reverse.t) === S.reverse.rate)).toEqual([560]);
    // the trap: the same piece in both runs
    expect(piece(...S.trap.a)).toBe(piece(...S.trap.b));
    expect(piece(...S.trap.a)).toBe(S.climb);
    expect(Math.round((S.theo.t / S.theo.v) * 1000) / 1000).toBe(0.007);
    expect(holesOf(S.copy)).toEqual(['350', 'L/min', '1,8', 'kg/L', '1,8', 'plus']);
    expect(piece(ECHELLE_SET.copy.v, ECHELLE_SET.copy.t)).toBe(350);
    expect(piece(ECHELLE_SET.copy.m, ECHELLE_SET.copy.bucket)).toBe(1.8);
    expect(1.8).toBeGreaterThan(ECHELLE_SET.copy.sand);
    expect(right(S.dire1)).toHaveLength(1);
  });
  it('the tank: slices of 300 L, the minutes that fill 2 100 L, the road, the trip, Théo’s sand', () => {
    const S = place('citerne').set;
    expect(S.rate).toBe(CITERNE_SET.rate);
    // a product is repeated addition: 6 slices of 300 L, 4 slices
    const rep = (p, n) => Array.from({ length: n }, () => p).reduce((a, b) => a + b, 0);
    expect(S.ask.map((m) => rep(S.rate, m))).toEqual([1800, 1200]);
    expect(rep(S.rate, 6)).toBeLessThanOrEqual(S.tank);
    expect(fits(S.fill, S.rate)).toBe(7);
    expect(
      S.predict.map((c) =>
        c.kind === 'road'
          ? rep(c.speed, c.t)
          : c.kind === 'roadTime'
            ? fits(c.d, c.speed)
            : c.kind === 'mass'
              ? Math.round(rep(c.rho, c.v) * 100) / 100
              : fits(c.h, c.speed),
      ),
    ).toEqual([4200, 5, 36, 18]);
    // the road of 5 km holds the predictions
    expect(rep(700, 6)).toBeLessThanOrEqual(5000);
    expect(piece(S.reverse.v, S.reverse.t)).toBe(420);
    const [[s1, t1], [s2, t2]] = S.trip.parts;
    expect(rep(s1, t1) + rep(s2, t2)).toBe(S.trip.station);
    expect(piece(S.trip.station, t1 + t2)).toBe(900);
    expect((s1 + s2) / 2).toBe(1050);
    expect(S.trip.station).toBeLessThanOrEqual(S.trip.km * 1000);
    expect(Math.round(rep(S.theo.rho, S.theo.v) * 100) / 100).toBe(40);
    expect(holesOf(S.copy)).toEqual(['3600', '3600', '9', '2400', 'n’est pas']);
    const [a, b, c] = CITERNE_SET.copy.dims;
    expect(a * b * c).toBe(3600);
    expect(fits(3600, CITERNE_SET.copy.rate)).toBe(9);
    expect(rep(CITERNE_SET.copy.rate, CITERNE_SET.copy.t)).toBe(2400);
  });
  it('the board: every calculation’s unit and value, by the oracle', () => {
    const T = TABLEAU_SET;
    const value = (c) => (c.op === '×' ? c.a * c.b : c.a / c.b);
    for (const c of [T.ladder, T.bache, T.theo, ...T.predict])
      expect(eq(value(c), c.value), JSON.stringify(c)).toBe(true);
    // 2 h must first be 120 min; Théo's 150 ÷ 1 350 is the wrong way round: its corrected value is 1 350 ÷ 150
    expect(eq(value(T.hours), T.hours.value)).toBe(false);
    expect(eq(T.hours.a * T.hours.b * 60, T.hours.value)).toBe(true);
    expect(unitBy(T.ladder.ua, T.ladder.op, T.ladder.ub)).toBe('m');
    expect(unitBy(T.bache.ua, T.bache.op, T.bache.ub)).toBe('min');
    expect(unitBy(T.theo.ua, T.theo.op, T.theo.ub)).toBe('L²/min');
    expect(T.predict.map((c) => unitBy(c.ua, c.op, c.ub))).toEqual(['L', 'm', 'm/min', 'kg']);
    for (const c of T.predict) expect(TRAY_UNITS).toContain(unitBy(c.ua, c.op, c.ub));
    expect(unitBy('L', '÷', 'L/min')).toBe('min');
    expect(unitBy('L/min', '÷', 'L')).toBe('1/min');
    expect(unitBy(T.theo2.ua, T.theo2.op, T.theo2.ub)).toBe('1/min');
    expect(T.theo2.ub === 'L' && T.theo2.b / T.theo2.a).toBe(T.theo2.value);
    expect(fits(T.reverse.v, T.reverse.rate)).toBe(5);
    expect(holesOf(place('tableau').set.copy)).toEqual(['m²/min', 'diviser', '6', '6']);
    expect(fits(T.copy.d, T.copy.speed)).toBe(6);
  });
  it('the windows’ examples, the tests’ questions and the sort are right', () => {
    expect(piece(24, 16)).toBe(1.5);
    expect(300 * 6).toBe(1800);
    expect(fits(2100, 300)).toBe(7);
    // the last round
    expect(piece(140, 20)).toBe(7);
    expect(320 * 5).toBe(1600);
    expect(fits(3900, 650)).toBe(6);
    expect(unitBy('kg/L', '×', 'L')).toBe('kg');
    expect(piece(3 * 600 + 1 * 1000, 4)).toBe(700);
    expect(STORY.rush.sort.map((n) => right(n.choices)[0])).toEqual(['multiplie', 'divise', 'multiplie', 'divise']);
    // the check-up
    expect(piece(84, 7)).toBe(12);
    expect((6 / 3) * 9).toBe(18);
    expect(4 * 3 * 2).toBe(24);
    for (const w of Object.values(STORY.windows)) expect(['composee', 'mesure', 'unites']).toContain(w.lab.kind);
  });
  it('every question has ONE right answer and two wrong ones, each with its reason', () => {
    for (const q of [...STORY.check.questions, ...STORY.rush.questions]) {
      expect(q.wrong, q.q).toHaveLength(2);
      for (const [t, why] of q.wrong) {
        expect(t, q.q).not.toBe(q.right);
        expect(why.length, q.q).toBeGreaterThan(10);
      }
    }
    for (const p of STORY.places)
      for (const [k, v] of Object.entries(p.set))
        if (Array.isArray(v) && v[0]?.text)
          expect(
            v.filter((c) => c.right),
            `${p.id}.${k}`,
          ).toHaveLength(1);
  });
  it('every formula of the story is KaTeX: no bare calculation outside the dollars', () => {
    const texts = [];
    const walk = (v) => {
      if (typeof v === 'string') texts.push(v);
      else if (typeof v === 'function') {
        let t;
        try {
          t = v(2, 3, 4, 5);
        } catch {
          t = v({ ...ECHELLE_SET.predict[0], ...CITERNE_SET.predict[0] });
        }
        texts.push(String(t));
      } else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => k !== 'formula' && walk(x));
    };
    walk({ ...STORY, voice: null });
    for (const t of texts) {
      const plain = t.split(/\$[^$]*\$/).join(' ');
      expect(plain, t).not.toMatch(/\d\s*[=×÷]\s*\d|\\[a-z]+/);
      expect(t.split('$').length % 2, t).toBe(1);
    }
  });
  it('never the word « faux »', () => {
    expect(/\bfaux\b|\bfausse\b/i.test(JSON.stringify({ ...STORY, voice: null }))).toBe(false);
  });
});

describe('its numbers stand apart', () => {
  const stories = storiesOf({ exceptId: ID });
  const bank = readBank(ID);
  it('compares with the chapter’s other stories only', () => {
    for (const s of stories) expect(s.file).toMatch(/grandeurs-et-volumes\//);
  });
  // the rule D12: a pair of numbers both ≥ 10 of the world must not stand on one line of another story or of the bank
  it('no pair of the world (both numbers ≥ 10) stands on one line of another story or of the bank', () => {
    const E = ECHELLE_SET;
    const C = CITERNE_SET;
    const T = TABLEAU_SET;
    const pairs = [
      [HOOK.tank, HOOK.poured],
      [HOOK.poured, 400],
      [HOOK.tank, 400],
      [E.test.h, E.test.t],
      [E.hose.v, 150],
      [E.sand.m, E.sand.v],
      ...E.predict.map((c) => [c.total, c.n]),
      [E.reverse.slips[0], E.reverse.rate],
      [E.trap.b[0], E.trap.b[1]],
      [E.copy.v, 350],
      [E.copy.m, E.copy.bucket],
      [C.rate, 1800],
      [C.fill, C.rate],
      [C.tank, C.rate],
      [700, 4200],
      [C.predict[1].d, 700],
      [C.reverse.v, 420],
      [750, 4500],
      [1350, 2700],
      [C.trip.station, 900],
      [C.theo.v, 40],
      [3600, 400],
      [2400, 400],
      [T.theo.value, T.theo.a],
      ...T.predict.map((c) => [c.a, c.value]),
      [T.reverse.v, T.reverse.rate],
      [T.hours.value, T.hours.a],
      [T.theo2.b, T.theo2.a],
      [T.copy.d, T.copy.speed],
    ].filter((p) => p.every((n) => Math.abs(n) >= 10));
    expect(pairs.length).toBeGreaterThanOrEqual(25);
    const hit = pairs
      .map((p) => ({ p, c: collisions(bank, p, { stories }) }))
      .filter(({ c }) => c.storyLines.length || c.bankLines.length || c.named)
      .map(
        ({ p, c }) =>
          `${p.join(' & ')}: ${[...c.storyLines, ...c.bankLines].slice(0, 2).join(' | ')}${c.named ? ' (named)' : ''}`,
      );
    expect(hit).toEqual([]);
  });
});

describe('the voice', () => {
  const lines = Object.entries(STORY.voice.lines);
  it('every fixed sentence is voiced, read aloud without a formula sign', () => {
    expect(lines.length).toBeGreaterThan(60);
    for (const [id, l] of lines) {
      expect(l.say, id).toBeTruthy();
      expect(l.say, id).not.toMatch(/[$\\{}=<>+×÷−€&_;²^/]|TODO|undefined|\d-\d|\bMme\b/);
      expect(l.screen, id).toBeTruthy();
    }
  });
  it('a formula and a unit are read the way they are said', () => {
    expect(spoken('$1\\,200 \\div 3 = 400$ L/min')).toBe('1200 divisé par 3 est égal à 400 litres par minute');
    expect(spoken('1,5 m/s : un virgule cinq mètre par seconde.')).toMatch(/^1,5 mètre par seconde/);
    expect(spoken('$\\dfrac{24 \\text{ m}}{16 \\text{ s}} = 1{,}5$ m/s')).toBe(
      '24 mètres, divisé par 16 secondes est égal à 1,5 mètre par seconde',
    );
    expect(spoken('Il reste des L²/min.')).toBe('Il reste des litres au carré par minute.');
    expect(spoken('Ce qui reste : 1/min.')).toBe('Ce qui reste: par minute.');
    expect(spoken('$16 \\div 24 \\approx 0{,}67$')).toBe('16 divisé par 24 est environ égal à 0,67');
    // a letter alone that is a unit only after a number, never inside a word or after an apostrophe
    expect(spoken('L’échelle s’arrête : les secondes s’annulent.')).toBe(
      'L’échelle s’arrête: les secondes s’annulent.',
    );
    expect(spoken('32 kg pour 20 L, 1,6 kg/L')).toBe('32 kilogrammes pour 20 litres, 1,6 kilogramme par litre');
    for (const l of Object.values(STORY.voice.lines)) expect(l.say).not.toMatch(/ètres?ètre|itres?itre|ondes?onde/);
  });
});
