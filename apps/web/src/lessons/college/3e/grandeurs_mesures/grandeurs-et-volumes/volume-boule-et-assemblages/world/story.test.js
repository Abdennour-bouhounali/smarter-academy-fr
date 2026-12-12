// The story of « La chocolaterie »: playable by kit2d, its numbers re-computed by an oracle of its own (exact fractions,
// never the world's formulas), its windows in order, its numbers apart from the chapter's other stories and from the
// bank, its voice clean.
import { describe, expect, it } from 'vitest';
import { collisions, readBank, storiesOf } from '../../../../../../common/gameworld/kit/authoring/test/bank';
import { holesOf } from '../../../../../../common/gameworld/kit2d/copy';
import { storyErrors } from '../../../../../../common/gameworld/kit2d/world2d';
import { GUITARE_SET, HOOK, MOULES_SET, PIECES, STORY, TEMPERAGE_SET, VITRINE_SET } from './story';
import { spoken } from './voice';

const ID = 'volume-boule-et-assemblages';
const place = (id) => STORY.places.find((p) => p.id === id);
const right = (list) => list.filter((c) => c.right).map((c) => c.text);

// ── the oracle: exact fractions [numerator, denominator] (BigInt), the factor of π kept apart ──
const g = (a, b) => (b === 0n ? (a < 0n ? -a : a) : g(b, a % b));
const F = (n, d = 1n) => {
  const [N, D] = [BigInt(n), BigInt(d)];
  const k = g(N, D) || 1n;
  return [N / k, D / k];
};
const dec = (s) => {
  const [i, f = ''] = String(s).split('.');
  return F(BigInt(i + f), 10n ** BigInt(f.length));
};
const mul = (...xs) => xs.reduce((a, b) => F(a[0] * b[0], a[1] * b[1]), F(1));
const add = (a, b) => F(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const sub = (a, b) => add(a, [-b[0], b[1]]);
const div = (a, b) => F(a[0] * b[1], a[1] * b[0]);
const num = (a) => Number(a[0]) / Number(a[1]);
const BALL = (rr) => mul(F(4, 3), dec(rr), dec(rr), dec(rr));
const DOME = (rr) => mul(F(2, 3), dec(rr), dec(rr), dec(rr));
const CYL = (rr, h) => mul(dec(rr), dec(rr), dec(h));
const CONE = (rr, h) => mul(F(1, 3), CYL(rr, h));
const is = (a, v) => expect(num(a)).toBeCloseTo(v, 9);
const round = (x, p) => Math.round(x * 10 ** p) / 10 ** p;
const approx = (k, p) => round(num(k) * Math.PI, p);

describe('the story', () => {
  it('holds everything a kit2d world needs', () => {
    expect(storyErrors(STORY)).toEqual([]);
  });
  it('four places, four windows in the order of the pack’s coach', () => {
    expect(STORY.places.map((p) => p.id)).toEqual(['moules', 'temperage', 'guitare', 'vitrine']);
    expect(STORY.places.map((p) => p.module)).toEqual([1, 2, 3, 4]);
    expect(Object.keys(STORY.windows)).toEqual(['boule', 'exacte', 'decomposer', 'assemblage']);
    expect(STORY.places.map((p) => p.key)).toEqual(['boule', 'exacte', 'decomposer', 'assemblage']);
    for (const p of STORY.places) expect(p.name.length, p.name).toBeLessThanOrEqual(16);
  });
  it('the opening question: 121,5π ÷ 4,5π = 27 = 3³', () => {
    const big = BALL(HOOK.big / 2);
    const small = BALL(HOOK.small / 2);
    is(big, 121.5);
    is(small, 4.5);
    is(div(big, small), 27);
    expect((HOOK.big / HOOK.small) ** 3).toBe(27);
    expect(STORY.hook.right).toBe('vingt-sept');
    // the wrong answers name their mistake: the ratio of the diameters (3), of the areas (9)
    expect(STORY.hook.answers.map(([id]) => id)).toEqual(['trois', 'neuf', 'vingt-sept']);
    expect(holesOf(STORY.hook.problem)).toEqual(['4,5', '121,5', '4,5', '27 truffes']);
  });
  it('the moulds: cone 1/3, dome 2/3, ball 4/3 of the cylinder πr³ (h = r), for every r', () => {
    for (const rr of ['4', '1.5', '7.5', '10.5']) {
      const c = CYL(rr, rr);
      expect(div(CONE(rr, rr), c)).toEqual(F(1, 3));
      expect(div(DOME(rr), c)).toEqual(F(2, 3));
      expect(div(BALL(rr), c)).toEqual(F(4, 3));
      expect(add(CONE(rr, rr), DOME(rr))).toEqual(c);
    }
    // eight truffles fill the ball of radius 3; four only half of it
    expect(mul(F(8), BALL('1.5'))).toEqual(BALL('3'));
    expect(div(mul(F(4), BALL('1.5')), BALL('3'))).toEqual(F(1, 2));
    const S = place('moules').set;
    expect(S.cases.map((c) => num(BALL(String(c.r))))).toEqual([1543.5, 3280.5, 121.5]);
    for (const c of S.cases.filter((x) => x.diam)) expect(c.diam / 2).toBe(c.r);
    is(BALL('27'), 26244); // 27 taken as the radius
    is(div(BALL('27'), BALL('13.5')), 8);
    // one cylinder and a third for the sphere: 1 157,625π a cylinder
    is(CYL('10.5', '10.5'), 1157.625);
    is(div(BALL('10.5'), CYL('10.5', '10.5')), 4 / 3);
    expect(num(BALL('10.5'))).toBeGreaterThan(1000);
    // the reverse: 4,5π → r³ = 3,375 → r = 1,5 → diameter 3
    is(div(dec(S.reverse.k), F(4, 3)), 3.375);
    expect(1.5 ** 3).toBe(3.375);
    expect(S.reverse.d).toBe(3);
    is(DOME(String(S.dome)), 2.25);
    is(div(dec('4.5'), DOME('1.5')), 2);
    is(mul(F(4, 3), dec('1.5'), dec('1.5')), S.theo.wrong); // Théo's square
    expect(holesOf(S.copy)).toEqual(['7,5', '562,5', 'la moitié', '281,25']);
    is(BALL(String(MOULES_SET.copy.d / 2)), 562.5);
    is(DOME(String(MOULES_SET.copy.d / 2)), 281.25);
  });
  it('the tempering machine: 24π → 75 ; 75,4 · 50π → 157 ; 157,1 · 36π → 113 against 8 × 14 = 112', () => {
    const S = place('temperage').set;
    is(CONE(String(S.cone.r), String(S.cone.h)), 24);
    is(CYL(String(S.cone.r), String(S.cone.h)), 72); // the third forgotten
    expect([approx(F(24), 0), approx(F(24), 1)]).toEqual([75, 75.4]);
    is(CYL(String(S.cyl.r), String(S.cyl.h)), 50);
    expect([approx(F(50), 0), approx(F(50), 1)]).toEqual([157, 157.1]);
    expect(round(50 * 3.14, 1)).toBe(157); // Théo's 3,14
    const batch = mul(F(S.batch), BALL(String(S.truffle)));
    is(batch, 36);
    expect([approx(batch, 0), approx(batch, 1)]).toEqual([113, 113.1]);
    expect(S.batch * S.ines).toBe(112);
    expect(round(S.batch * 14.1, 1)).toBe(112.8);
    expect(approx(F(9, 2), 0)).toBe(S.ines);
    expect(S.cases.map((c) => approx(dec(String(c.k)), c.d))).toEqual([14.1, 154, 31.4]);
    is(CYL('3.5', '4'), 49);
    expect(approx(F(32), 3)).toBe(100.531);
    expect(Math.floor(32 * Math.PI * 1000) / 1000).toBe(100.53);
    expect(S.pave.reduce((a, b) => a * b, 1)).toBe(60);
    // every volume poured in the tube stays under its 200 cm³, the pavé's 60π (the trap) excepted
    for (const k of [24, 50, 36, 4.5, 49, 10, 32]) expect(k * Math.PI).toBeLessThan(200);
    expect(holesOf(S.copy)).toEqual(['4,5', '27', '85', '84', 'n’est pas le même']);
    expect(approx(F(27), 0)).toBe(85);
    expect(6 * 14).toBe(84);
  });
  it('the guitar: the pieces’ joints; the donjon is 15 cm tall', () => {
    const height = (p) => p.reduce((t, s) => t + (s.kind === 'ball' ? 2 * s.r : /dome/i.test(s.kind) ? s.r : s.h), 0);
    expect(height(PIECES.donjon)).toBe(15);
    expect(height(PIECES.tour)).toBe(13);
    for (const id of [...GUITARE_SET.goal1, ...GUITARE_SET.goal2, ...GUITARE_SET.cases])
      expect(PIECES[id]).toBeTruthy();
    // the dragée: 4,5π + 2 × 2,25π = 9π (its cylinder is 2 cm tall)
    is(add(CYL('1.5', '2'), mul(F(2), DOME('1.5'))), 9);
    expect(holesOf(place('guitare').set.copy)).toEqual(['3', 'pavé droit', 'cylindre', 'un cône', '2']);
  });
  it('the shop window: every assembly and hollow', () => {
    const S = place('vitrine').set;
    is(CYL(...S.tour.cyl.map(String)), 40);
    is(CONE(...S.tour.cone.map(String)), 4);
    is(add(CYL('1.5', '2'), DOME('1.5')), 6.75);
    is(CYL(...S.pot.cyl.map(String)), 96);
    is(CONE(...S.pot.cone.map(String)), 32);
    is(sub(F(96), F(32)), 64);
    const bloc = S.bloc.pave.reduce((a, b) => a * b, 1);
    expect(bloc).toBe(192);
    is(mul(F(S.bloc.domes), DOME(String(S.bloc.r))), 9);
    expect(round(192 - 9 * Math.PI, 1)).toBe(163.7);
    // the pion against the tower: 24π + 4π + 4,5π = 32,5π < 44π
    is(add(add(CYL('2', '6'), CONE('2', '3')), BALL('1.5')), 32.5);
    expect(32.5).toBeLessThan(44);
    expect(3 * 3 * 5 + (3 * 3 * 4) / 3).toBe(57);
    // the new tower: (56 − 4) ÷ 2² = 13
    is(div(sub(F(S.newTower.k), CONE('2', '3')), F(4)), S.newTower.h);
    // the box: 162 − 27π ≈ 77,2 ; adding gives more than the box
    const box = S.coffret.box.reduce((a, b) => a * b, 1);
    expect(box).toBe(162);
    is(mul(F(S.coffret.n), BALL(String(S.coffret.r))), 27);
    expect(round(162 - 27 * Math.PI, 1)).toBe(77.2);
    expect(162 + 27 * Math.PI).toBeGreaterThan(box);
    // the cup: 75π − 25π = 50π, Théo's 100π
    is(CYL('5', '3'), 75);
    is(CONE('5', '3'), 25);
    expect(75 + 25).toBe(S.coupelle.wrong);
    // the copy: 200π − 112π = 88π ≈ 276
    is(CYL('5', '8'), 200);
    is(CYL('4', '7'), 112);
    expect(approx(F(88), 0)).toBe(276);
    expect(holesOf(S.copy)).toEqual(['retranche', '200', '112', '88', '276']);
  });
  it('the windows’ examples, the tests’ questions and the sort are right', () => {
    is(BALL('1.5'), 4.5);
    expect(approx(F(64), 0)).toBe(201);
    expect([2 ** 3, 4 ** 3, 5 * 4 * 2]).toEqual([8, 64, 40]);
    is(CYL('2', '5'), 20);
    expect(45 / 3).toBe(15);
    is(DOME('1.5'), 2.25);
    is(BALL('4.5'), 121.5);
    expect(4.5 ** 3).toBe(91.125);
    expect(STORY.rush.sort.map((n) => right(n.choices)[0])).toEqual([
      'on ajoute',
      'on retranche',
      'on retranche',
      'on ajoute',
    ]);
    for (const w of Object.values(STORY.windows)) expect(Object.keys(STORY.windows)).toContain(w.lab.kind);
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
      else if (typeof v === 'function') texts.push(String(v(2, 3, 4, 5)));
      else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => k !== 'formula' && walk(x));
    };
    walk({ ...STORY, voice: null });
    for (const t of texts) {
      const plain = t.split(/\$[^$]*\$/).join(' ');
      expect(plain, t).not.toMatch(/\d\s*[=×÷]\s*\d|\d\s+[-+]\s+\d|\\[a-z]+/);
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
    expect(stories.length).toBeGreaterThan(0);
    for (const s of stories) expect(s.file).toMatch(/grandeurs-et-volumes\//);
  });
  // the design's rule D12: a pair of numbers both ≥ 10 on one line of another story or of the bank
  it('no pair of the world (both numbers ≥ 10) stands on one line of another story or of the bank', () => {
    const pairs = [
      [121.5, 27],
      [1543.5, 10.5],
      [3280.5, 27],
      [26244, 27],
      [562.5, 281.25],
      [75, 75.4],
      [157, 157.1],
      [113, 113.1],
      [112, 113],
      [36, 113],
      [49, 154],
      [10, 31.4],
      [32, 100.53],
      [27, 85],
      [84, 85],
      [40, 44],
      [96, 64],
      [96, 32],
      [192, 163.7],
      [32.5, 44],
      [45, 57],
      [56, 13],
      [52, 13],
      [162, 77.2],
      [75, 25],
      [75, 50],
      [200, 112],
      [88, 276],
      [45, 15],
    ];
    const hit = pairs
      .map((p) => ({ p, c: collisions(bank, p, { stories }) }))
      .filter(({ c }) => c.storyLines.length || c.bankLines.length || c.named)
      .map(
        ({ p, c }) =>
          `${p.join(' & ')}: ${[...c.storyLines, ...c.bankLines].slice(0, 2).join(' | ')}${c.named ? ' (named)' : ''}`,
      );
    expect(hit).toEqual([]);
  });
  it('its balls are never the bank’s (radius 3, 6, 9, 12, 15)', () => {
    const radii = [
      MOULES_SET.r,
      ...MOULES_SET.cases.map((c) => c.r),
      MOULES_SET.dome,
      MOULES_SET.copy.d / 2,
      TEMPERAGE_SET.truffle,
      VITRINE_SET.coffret.r,
      HOOK.big / 2,
      HOOK.small / 2,
    ];
    for (const rr of radii) expect([3, 6, 9, 12, 15], `${rr}`).not.toContain(rr);
  });
});

describe('the voice', () => {
  const lines = Object.entries(STORY.voice.lines);
  it('every fixed sentence is voiced, read aloud without a formula sign', () => {
    expect(lines.length).toBeGreaterThan(80);
    for (const [id, l] of lines) {
      expect(l.say, id).toBeTruthy();
      expect(l.say, id).not.toMatch(/[$\\{}=<>+×÷−€&_;²³^]|TODO|undefined|\d-\d|\bMme\b|cm³/);
      expect(l.screen, id).toBeTruthy();
    }
  });
  it('a formula is read the way it is said', () => {
    expect(spoken('$V = \\frac{4}{3} \\times \\pi \\times r^3$')).toBe('V égale quatre tiers fois pi fois r au cube');
    expect(spoken('$121{,}5\\pi$ cm³')).toBe('121,5 pi centimètres cubes');
    expect(spoken('$192 - 9\\pi$')).toBe('192 moins 9 pi');
    expect(spoken('$36\\pi \\approx 113{,}1$ cm³')).toBe('36 pi environ 113,1 centimètres cubes');
    expect(spoken('chez Mme Roux')).toBe('chez Madame Roux');
    // the units, read once (a unit replaced must not be read again)
    expect(spoken('1,5 cm et 3 cm, 60 cm³')).toBe('1,5 centimètre et 3 centimètres, 60 centimètres cubes');
    for (const l of Object.values(STORY.voice.lines)) expect(l.say).not.toMatch(/ètres?ètre/);
  });
});
