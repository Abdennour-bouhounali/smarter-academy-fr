// The story of « Le club de tennis »: playable by kit2d, its numbers re-computed by an interpreter of its own (plain
// while-loops over plain numbers — not the kit's, not the world's machine), its windows in order, its words born in the
// right window, its numbers apart from the other stories and from the bank, its voice clean.
import { describe, expect, it } from 'vitest';
import { collisions, readBank, storiesOf } from '../../../../../../common/gameworld/kit/authoring/test/bank';
import { holesOf } from '../../../../../../common/gameworld/kit2d/copy';
import { storyErrors } from '../../../../../../common/gameworld/kit2d/world2d';
import { ATELIER_SET, COURT_SET, HALLE_SET, HOOK, K, STORY, TOURNOI_SET } from './story';
import { spoken } from './voice';

const ID = 'boucles-et-conditions';
const place = (id) => STORY.places.find((p) => p.id === id);
const right = (list) => list.filter((c) => c.right).map((c) => c.text);
const r3 = (x) => Math.round(x * 1000) / 1000 + 0;

// ── an oracle of its own ──
/** « mettre v à a ; répéter jusqu'à test(v) [act(v) ; v ← v + d] »: the values acted on, the value at the end. */
const until = (a, d, test, most = 200) => {
  const acted = [];
  let v = a;
  while (!test(v)) {
    acted.push(v);
    v = r3(v + d);
    if (acted.length > most) return { acted, end: null };
  }
  return { acted, end: v };
};
const OP = { '>': (x, L) => x > L, '<': (x, L) => x < L, '=': (x, L) => x === L, '≤': (x, L) => x <= L };
/** The tennis scoreboard's rule, by hand: 0 → 15 → 30 → 40, then 50 for the game. */
const rule = (s, cmp = '<') => (OP[cmp](s, 30) ? s + 15 : s + 10);

describe('the story', () => {
  it('holds everything a kit2d world needs', () => {
    expect(storyErrors(STORY)).toEqual([]);
  });
  it('four places, four windows in the order of the pack’s coach', () => {
    expect(STORY.places.map((p) => p.id)).toEqual(['court', 'halle', 'tournoi', 'atelier']);
    expect(STORY.places.map((p) => p.module)).toEqual([1, 2, 3, 4]);
    expect(Object.keys(STORY.windows)).toEqual([K.jusqua, K.si, K.simul, K.teste]);
    expect(STORY.places.map((p) => p.key)).toEqual([K.jusqua, K.si, K.simul, K.teste]);
    for (const p of STORY.places) expect(p.name.length, p.name).toBeLessThanOrEqual(20);
    expect(Object.values(STORY.windows).map((x) => x.lab.kind)).toEqual(['rampe', 'tableau', 'simulation', 'etabli']);
  });
  it('the opening question: « balles » 0, 2, …, 26, 28 — never 27; the basket of 58 empties; « > 26 » gives 28', () => {
    const seen = [];
    let balles = 0;
    let basket = HOOK.basket;
    while (balles !== HOOK.target && basket >= HOOK.step) {
      seen.push(balles);
      basket -= HOOK.step;
      balles += HOOK.step;
    }
    expect(seen).not.toContain(HOOK.target);
    expect(basket).toBe(0);
    expect(HOOK.basket - basket).toBe(58);
    const fixed = until(0, HOOK.step, (v) => v > HOOK.fixed);
    expect([fixed.acted.length * HOOK.step, fixed.acted.length, fixed.end]).toEqual([28, 14, 28]);
    expect(STORY.hook.right).toBe('panier');
    expect(holesOf(STORY.hook.problem)).toEqual(['28', 'jamais vraie', '58', '28']);
  });
  it('the court: 4 good returns, the ramp 37 … 79, the predictions, Jeanne, the trap, the copy', () => {
    const S = place('court').set;
    // Malik misses every third ball: the 2nd, the 5th, the 8th…
    let good = 0;
    let balls = 0;
    while (good !== S.returns) {
      balls += 1;
      if (balls % 3 !== 2) good += 1;
    }
    expect(balls).toBe(6);
    const ramp = until(S.ramp.start, S.ramp.step, (v) => v > S.ramp.last);
    expect([ramp.acted.length, ramp.acted.at(-1), ramp.end]).toEqual([S.ramp.balls, S.ramp.last, S.ramp.end]);
    expect(until(37, 7, (v) => v === 79).acted.length).toBe(6);
    expect(until(37, 7, (v) => v < 79).acted.length).toBe(0);
    expect(S.predict.map((c) => until(c.a, c.d, (v) => v > c.L).acted.length)).toEqual(S.predict.map((c) => c.n));
    for (const L of [71, 72, 73, 74, 75]) expect(until(S.jeanne.a, S.jeanne.d, (v) => v > L).acted.length).toBe(10);
    expect(until(S.jeanne.a, S.jeanne.d, (v) => v > 75).acted.at(-1)).toBe(S.jeanne.last);
    expect(until(S.trap.a, 7, (v) => v > S.trap.L).acted.length).toBe(0);
    const C = COURT_SET.copy;
    const copy = until(C.a, C.d, (v) => v > C.L);
    expect([copy.acted.slice(1, 4), copy.acted.length, copy.end]).toEqual([[49, 54, 59], 9, 89]);
    expect(until(C.a, C.d, (v) => v === C.L).acted.length).toBe(8);
    expect(holesOf(S.copy)).toEqual(['49', '54', '59', '9', '89', '8']);
    expect(COURT_SET.ramp).toEqual({ start: 37, step: 7, last: 79, end: 86, balls: 7 });
  });
  it('the hall: the sweep inside the singles, the predictions, the board 0 → 15 → 30 → 40, Jeanne, the copy', () => {
    const S = place('halle').set;
    /** The sweep, the « si » at the top of the loop: one aim per ball. */
    const sweep = ({ from, step, max, per }, balls) => {
      const aims = [];
      let x = from;
      while (aims.length < balls) {
        if (x > max + 1e-9) x = from;
        for (let i = 0; i < per && aims.length < balls; i += 1) aims.push(x);
        x = r3(x + step);
      }
      return aims;
    };
    const aims = sweep(S.sweep, S.sweep.balls);
    expect(aims.every((x) => Math.abs(x) <= 8.23 / 2)).toBe(true);
    expect(new Set(aims).size).toBe(5);
    // without the « si »: the last two at 4,2 m, out of the singles (half width 4,115 m)
    expect(r3(S.sweep.from + 5 * S.sweep.step)).toBe(4.2);
    expect(S.predict[0].at).toBe(sweep(S.predict[0], S.predict[0].ball).at(-1));
    expect(S.predict[1].at).toBe(sweep(S.predict[1], S.predict[1].ball).at(-1));
    let s = 0;
    const board = [s];
    for (let i = 0; i < S.predict[2].points; i += 1) board.push((s = rule(s)));
    expect(board).toEqual([0, 15, 30, S.predict[2].score]);
    // Jeanne: −4, −2, 0, 2, 4 then back: the threshold T keeps 4 and sends 6 back: 4 ≤ T < 6
    expect(sweep({ from: -4, step: 2, max: 4, per: 1 }, 6)).toEqual([-4, -2, 0, 2, 4, -4]);
    expect(S.jeanne.T).toEqual([4, 6]);
    expect(sweep({ from: -4, step: 2, max: 5.9, per: 1 }, 6)).toEqual([-4, -2, 0, 2, 4, -4]);
    let c = 0;
    const loose = [c];
    for (let i = 0; i < 3; i += 1) loose.push((c = rule(c, '≤')));
    expect(loose).toEqual([0, 15, 30, 45]);
    expect(holesOf(S.copy)).toEqual(['15', '30', '40', '45']);
    expect(HALLE_SET.sweep.balls).toBe(12);
  });
  it('the tournament: 2 out of 5, 26 of 65, the predictions, the reverse 0,75, the other opponent, the copy', () => {
    const S = place('tournoi').set;
    const p = (m, cmp, k) => {
      let n = 0;
      for (let v = 1; v <= m; v += 1) if (OP[cmp](v, k)) n += 1;
      return n / m;
    };
    expect(p(S.m, '≤', S.k)).toBe(0.4);
    expect(S.realRev / S.real).toBe(0.4);
    expect(S.predict.map((c) => r3(c.N * p(c.m, '≤', c.k)))).toEqual(S.predict.map((c) => c.about));
    expect(p(S.second.m, '≤', 3)).toBe(S.second.p);
    expect(p(S.other.m, '≤', S.other.k)).toBe(S.other.p);
    expect(p(5, '<', 2)).toBe(0.2);
    expect(r3(TOURNOI_SET.copy.N * p(TOURNOI_SET.copy.m, '≤', TOURNOI_SET.copy.k))).toBe(56);
    expect(holesOf(S.copy)).toEqual(['avant la boucle', '0,7', '56']);
    expect(TOURNOI_SET.batches).toEqual([65, 850, 8500]);
  });
  it('the workshop: 65 then −1 until « b < 0 » coughs once; the predictions; 43; « = 22 » by threes; the copy', () => {
    const S = place('atelier').set;
    const down = until(S.basket, -1, (v) => v < 0);
    expect([down.acted.length, down.acted.length - S.basket, down.end]).toEqual([66, 1, -1]);
    expect(until(S.basket, -1, (v) => v === 0).acted.length).toBe(65);
    expect(until(64, -1, (v) => v === 0).acted.length).toBe(64);
    expect(S.predict.map((c) => until(c.start, c.d, (v) => OP[c.cmp](v, c.L)).acted.length)).toEqual(
      S.predict.map((c) => c.n),
    );
    expect(until(S.spare, -1, (v) => v < 0).acted.length).toBe(44);
    expect(until(S.spare, -1, (v) => v === 0).acted.length).toBe(43);
    const jump = until(0, 3, (v) => v === S.jump.target, 21);
    expect(jump.end).toBe(null);
    expect(jump.acted.slice(7, 9)).toEqual([21, 24]);
    expect(S.jump.basket / 3).toBe(22);
    expect(until(0, 2, (v) => v === S.jump.target).acted.length).toBe(11);
    expect(holesOf(S.copy)).toEqual(['44', 'répéter jusqu’à b < 0', '43']);
    expect(ATELIER_SET.spare).toBe(43);
  });
  it('the last round and the check-up are right', () => {
    let n = 5;
    while (!(n > 55)) n *= 2;
    expect(n).toBe(80);
    expect(until(80, 1, (v) => v > 55).acted.length).toBe(0);
    const x = -1;
    expect(x < 0 ? x + 3 : x - 3).toBe(2);
    expect(7 / 10).toBe(0.7);
    expect(STORY.rush.questions.map((q) => q.right)).toEqual(['80', '0', '2', '0,7', 'avant la boucle']);
    // the sort: does « = » meet its value?
    const meets = (a, step, L, times = false) => {
      let v = a;
      for (let i = 0; i < 50; i += 1) {
        if (v === L) return true;
        v = times ? v * step : v + step;
        if (Math.abs(v) > 1000) return false;
      }
      return false;
    };
    expect([
      meets(11, 5, 31),
      meets(11, 4, 34),
      until(43, -6, (v) => v < 0).end !== null,
      meets(2, 3, 44, true),
    ]).toEqual([true, false, true, false]);
    expect(STORY.rush.sort.map((q) => right(q.choices)[0])).toEqual([
      's’arrête',
      'ne s’arrête jamais',
      's’arrête',
      'ne s’arrête jamais',
    ]);
    // the check-up: 14 + 3 × 4; 16 > 19; 10 is not > 10; 2 faces of 6; 9 ÷ 50
    expect([14 + 3 * 4, 16 > 19, 10 > 10, r3(2 / 6), 9 / 50]).toEqual([26, false, false, r3(1 / 3), 0.18]);
    expect(STORY.check.questions.map((q) => q.right.replace(/\u00a0/g, ' '))).toEqual([
      '26',
      'fausse',
      '« petit »',
      '$\\dfrac{1}{3}$',
      '$0{,}18$',
    ]);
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
        if (Array.isArray(v) && v[0]?.text) {
          expect(
            v.filter((c) => c.right),
            `${p.id}.${k}`,
          ).toHaveLength(1);
          for (const c of v.filter((x) => !x.right)) expect(c.why, `${p.id}.${k}`).toBeTruthy();
        }
  });
  it('every formula of the story is KaTeX: no bare calculation outside the dollars', () => {
    const texts = [];
    const walk = (v, k) => {
      if (typeof v === 'string' && k !== 'formula') texts.push(v);
      else if (v && typeof v === 'object') Object.entries(v).forEach(([kk, x]) => walk(x, kk));
    };
    walk({ ...STORY, voice: null });
    for (const s of texts) {
      const plain = s.split(/\$[^$]*\$/).join(' ');
      expect(plain, s).not.toMatch(/\d\s*[×÷]\s*\d|\\[a-z]+/);
      expect(s.split('$').length % 2, s).toBe(1);
    }
  });
  it('never the word « faux » (a condition may be « fausse »: its value, never a verdict on him)', () => {
    expect(/(?<!\p{L})faux(?!\p{L})/iu.test(JSON.stringify({ ...STORY, voice: null }))).toBe(false);
  });
  it('the words are born in their window: none of a later window is used before it', () => {
    const of = (id) => [
      ...Object.values(STORY.talk[id]).filter((x) => typeof x === 'string'),
      JSON.stringify(place(id).set),
    ];
    const using = (texts, words) => words.filter((w) => texts.some((s) => s.toLowerCase().includes(w)));
    expect(using(of('court'), ['compteur', 'aléatoire', 'trace', 'simulation'])).toEqual([]);
    expect(using(of('halle'), ['compteur', 'aléatoire', 'trace', 'simulation'])).toEqual([]);
    expect(using(of('tournoi'), ['la trace'])).toEqual([]);
  });
});

describe('its numbers stand apart', () => {
  const stories = storiesOf({ exceptId: ID });
  const bank = readBank(ID);
  // the rule D12: a pair of numbers of the world (one ≥ 10, or a decimal) must not stand on one line of another story
  // or of the bank
  it('no pair of the world stands on one line of another story or of the bank', () => {
    const C = COURT_SET;
    const T = TOURNOI_SET;
    const A = ATELIER_SET;
    const pairs = [
      [HOOK.basket, HOOK.target],
      [HOOK.target, 28],
      [HOOK.fixed, 28],
      [C.ramp.start, C.ramp.last],
      [C.ramp.last, C.ramp.end],
      [34, 74],
      [52, 82],
      [38, 86],
      [C.jeanne.a, C.jeanne.last],
      [C.trap.a, C.trap.L],
      [C.copy.a, C.copy.L],
      [C.copy.L, 89],
      [-2.8, 2.8],
      [1.4, 2.8],
      [4.2, -2.8],
      [8.23, 4.115],
      [15, 30],
      [30, 40],
      [T.real, T.realRev],
      [T.batches[1], T.batches[2]],
      [56, 21],
      [28, 7],
      [20, 8],
      [0.375, 0.75],
      [80, 56],
      [A.basket, 66],
      [A.basket, 64],
      [58, 29],
      [25, 9],
      [35, 8],
      [A.spare, 44],
      [22, 66],
      [21, 24],
    ];
    const hit = pairs
      .map((p) => ({ p, c: collisions(bank, p, { stories }) }))
      .filter(({ c }) => c.storyLines.length || c.bankLines.length || c.named)
      .map(
        ({ p, c }) =>
          `${p.join(' & ')}: ${[...c.storyLines, ...c.bankLines].slice(0, 2).join(' | ')}${c.named ? ' (named)' : ''}`,
      );
    expect(hit.join('\n')).toBe('');
  });
});

describe('the voice', () => {
  const lines = Object.entries(STORY.voice.lines);
  it('every fixed sentence is voiced, read aloud without a formula sign', () => {
    expect(lines.length).toBeGreaterThan(60);
    for (const [id, l] of lines) {
      expect(l.say, id).toBeTruthy();
      expect(l.say, id).not.toMatch(/[$\\{}=<>+×÷−€&_;²^/☐]|TODO|undefined|\d-\d|\d–\d|\bMme\b|\bM\. /);
      expect(l.screen, id).toBeTruthy();
      expect(l.screen.length, id).toBeLessThanOrEqual(400);
    }
  });
  it('a block, a comparison and a unit are read the way they are said', () => {
    expect(spoken('jusqu’à vitesse > 79')).toBe('jusqu’à vitesse plus grand que 79');
    expect(spoken('jusqu’à b < 0')).toBe('jusqu’à b plus petit que 0');
    expect(spoken('jusqu’à balles = 27')).toBe('jusqu’à balles égal à 27');
    expect(spoken('une balle à 79 km/h')).toBe('une balle à 79 kilomètres heure');
    expect(spoken('le court n° 4 et M. Benali')).toBe('le court numéro 4 et Monsieur Benali');
    expect(spoken('ajouter −1 à b')).toBe('ajouter moins 1 à b');
    // a unit letter is never read inside a word
    expect(spoken('à 4,2 m du centre, 5 min, un match')).toBe('à 4,2 mètres du centre, 5 min, un match');
  });
});
