// The story of « La game jam »: playable by kit2d, its numbers re-computed by an oracle of its own (a clock that walks
// the sprites a hundredth of a second at a time, costumes as intervals that overlap — not the world's model in
// `gameJam/field.js`), its windows in order, its numbers apart from the other stories of the unit and from the bank, its
// voice clean.
import { describe, expect, it } from 'vitest';
import { collisions, readBank, storiesOf } from '../../../../../../common/gameworld/kit/authoring/test/bank';
import { holesOf } from '../../../../../../common/gameworld/kit2d/copy';
import { storyErrors } from '../../../../../../common/gameworld/kit2d/world2d';
import { HOOK, K, MEDIA_SET, SIZES, STORY } from './story';
import { spoken } from './voice';

const ID = 'scripts-en-parallele';
const place = (id) => STORY.places.find((p) => p.id === id);
const right = (list) => list.filter((c) => c.right).map((c) => c.text);
const plain = (s) => s.replace(/[  ]/g, ' ');

// ── an oracle of its own ──
/** The patrol walked by hand, a hundredth of a second at a time: from −a, towards +a, bouncing at each end. */
const walk = (a, T, at) => {
  const v = (2 * a) / T;
  let x = -a;
  let dir = 1;
  const steps = Math.round(at * 100);
  for (let i = 0; i < steps; i += 1) {
    x += (dir * v) / 100;
    if (x >= a - 1e-9) {
      x = a - (x - a);
      dir = -1;
    } else if (x <= -a + 1e-9 && i > 0) {
      x = -a + (-a - x);
      dir = 1;
    }
  }
  return Math.round(x * 1000) / 1000 + 0;
};
/** Is the patrol moving right at that instant (looked a hundredth later)? */
const rightward = (a, T, at) => walk(a, T, at + 0.01) > walk(a, T, at);
/** Two costumes as intervals of the x axis: do they overlap (bord contre bord is not a touch)? */
const overlap = (x1, w1, x2, w2) => Math.min(x1 + w1 / 2, x2 + w2 / 2) - Math.max(x1 - w1 / 2, x2 - w2 / 2) > 1e-9;
const KW = SIZES.keeper;
const BW = SIZES.ball;
const K1 = MEDIA_SET.keeper;

describe('the story', () => {
  it('holds everything a kit2d world needs', () => {
    expect(storyErrors(STORY)).toEqual([]);
  });
  it('three places, three windows in the order of the pack’s coach', () => {
    expect(STORY.places.map((p) => p.id)).toEqual(['mediatheque', 'espace', 'salle']);
    expect(STORY.places.map((p) => p.module)).toEqual([1, 2, 3]);
    expect(Object.keys(STORY.windows)).toEqual([K.par, K.inter, K.jeu]);
    expect(STORY.places.map((p) => p.key)).toEqual([K.par, K.inter, K.jeu]);
    for (const p of STORY.places) expect(p.name.length, p.name).toBeLessThanOrEqual(20);
    expect(Object.values(STORY.windows).map((x) => x.lab.kind)).toEqual(['montage', 'collisions', 'atelier']);
  });
  it('the costumes: 46 and 18 pas touch under 32; bord contre bord is not a touch', () => {
    expect(SIZES).toEqual({ keeper: 46, ball: 18, reach: 32 });
    expect(overlap(0, KW, 31, BW)).toBe(true);
    expect(overlap(0, KW, 32, BW)).toBe(false);
  });
  it('the opening question: the ball arrives at 5,5 s, the keeper at 39, 10 pas apart: saved', () => {
    expect(HOOK.wait + 1).toBe(HOOK.arrive);
    expect(walk(HOOK.a, HOOK.T, HOOK.arrive)).toBe(HOOK.keeper);
    expect(rightward(HOOK.a, HOOK.T, HOOK.arrive)).toBe(true);
    expect(Math.abs(HOOK.aim - HOOK.keeper)).toBe(HOOK.gap);
    expect(overlap(HOOK.keeper, KW, HOOK.aim, BW)).toBe(true);
    expect(STORY.hook.right).toBe('arrete');
    expect(holesOf(STORY.hook.problem)).toEqual(['5,5', '39', '10', 'il l’arrête']);
  });
  it('the médiathèque: the keeper ±63 in 1,4 s; the waits, the predictions, the reverse, the trap, the copy', () => {
    const S = place('mediatheque').set;
    const at = (t) => walk(K1.a, K1.T, t);
    expect(at(S.left.arrive)).toBe(-63);
    expect(S.left.wait + 1).toBe(S.left.arrive);
    expect([at(S.centre.arrive), rightward(K1.a, K1.T, S.centre.arrive)]).toEqual([0, true]);
    expect([at(S.centre.early), rightward(K1.a, K1.T, S.centre.early)]).toEqual([0, true]);
    expect(S.centre.wait + 1).toBe(S.centre.arrive);
    expect(at(S.trapGoal.arrive)).toBe(S.trapGoal.keeper);
    expect(at(S.scrub.t)).toBe(S.scrub.keeper);
    // the ball, 172 pas below, at 2,5 s on a glide started at 1,8 s
    expect(Math.round((-86 + 172 * (S.scrub.t - S.scrub.wait)) * 10) / 10).toBe(S.scrub.ball);
    for (const c of S.predict) {
      expect(c.wait + 1, `${c.wait}`).toBe(c.arrive);
      expect(at(c.arrive), `${c.wait}`).toBe(c.keeper);
      expect(Math.abs(c.aim - c.keeper)).toBe(c.gap);
    }
    expect(S.predict.map((c) => c.keeper)).toEqual([9, 63, -27, -18]);
    expect([at(S.reverse.arrive), rightward(K1.a, K1.T, S.reverse.arrive)]).toEqual([18, false]);
    expect(S.reverse.wait + 1).toBe(S.reverse.arrive);
    expect(at(S.trap.wait + 1)).toBe(S.trap.want);
    expect(at(S.trap.slipArrive)).toBe(S.trap.slipKeeper);
    const C = S.copyN;
    expect([C.wait + 1, walk(C.a, C.T, C.arrive), (2 * C.a) / C.T]).toEqual([C.arrive, C.keeper, C.speed]);
    expect(Math.abs(C.aim - C.keeper)).toBe(C.gap);
    expect(holesOf(S.copy)).toEqual(['3,6', '0', '27']);
  });
  it('the espace jeunes: the shots, the predictions, the reverse 30, the copy', () => {
    const S = place('espace').set;
    const at = (t) => walk(K1.a, K1.T, t);
    const saves = S.shots.map((s) => overlap(at(s.wait + 1), KW, s.aim, BW));
    expect(saves).toEqual([false, true, true, false, true]);
    for (const c of S.predict) {
      expect(Math.abs(c.ball - c.keeper)).toBe(c.gap);
      expect(overlap(c.keeper, KW, c.ball, BW), `${c.keeper}`).toBe(c.save);
    }
    let x = S.reverse.ball - 100;
    while (!overlap(x, KW, S.reverse.ball, BW)) x += 1;
    expect(x).toBe(S.reverse.from);
    expect(overlap(S.reverse.edge, KW, S.reverse.ball, BW)).toBe(false);
    const C = S.copyN;
    expect([Math.abs(C.near - C.keeper), overlap(C.keeper, KW, C.near, BW)]).toEqual([C.nearGap, true]);
    expect([Math.abs(C.far - C.keeper), overlap(C.keeper, KW, C.far, BW)]).toEqual([C.farGap, false]);
    expect(holesOf(S.copy)).toEqual(['19', 'arrêt', '65', 'but', 'le ballon']);
  });
  it('the salle des fêtes: 17 pas a press, the predictions, −68 in 4 presses, the copy', () => {
    const S = place('salle').set;
    const at = (t) => walk(K1.a, K1.T, t);
    for (const c of S.predict) {
      let aim = 0;
      for (let i = 0; i < c.presses; i += 1) aim += c.dir === '→' ? S.step : -S.step;
      expect(aim).toBe(c.x);
      expect(c.at + 1).toBe(c.arrive);
      expect(at(c.arrive)).toBe(c.keeper);
      expect(Math.abs(c.x - c.keeper)).toBe(c.gap);
      expect(overlap(c.keeper, KW, c.x, BW)).toBe(c.save);
    }
    let presses = 0;
    for (let aim = 0; aim !== S.reverse.aim; aim -= S.step) presses += 1;
    expect(presses).toBe(S.reverse.presses);
    const C = S.copyN;
    expect([-C.presses * S.step, at(C.arrive), Math.abs(C.x - C.keeper)]).toEqual([C.x, C.keeper, C.gap]);
    expect(overlap(C.keeper, KW, C.x, BW)).toBe(false);
    expect(holesOf(S.copy)).toEqual(['-51', '60', 'un but']);
  });
  it('the last round and the check-up are right', () => {
    expect(STORY.rush.questions.map((q) => q.right)).toEqual([
      'en même temps',
      '0',
      'toujours non',
      'tous les scripts',
      '55',
    ]);
    expect([walk(62, 2, 3), 5 * 11]).toEqual([0, 55]);
    expect(STORY.rush.sort.map((q) => right(q.choices)[0])).toEqual([
      'ne part jamais',
      'part',
      'ne part jamais',
      'part, quand on presse espace',
    ]);
    // the check-up: −72 + 72 × 0,5; |61 − 14| = 47 < 66
    expect([walk(72, 2, 0.5), Math.abs(61 - 14) < 66]).toEqual([-36, true]);
    expect(STORY.check.questions.map((q) => plain(q.right))).toEqual([
      'quand on clique sur le drapeau vert',
      'vers la droite',
      '$-36$',
      'tous les lutins qui ont un script « quand je reçois but »',
      'oui',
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
          for (const c of v.filter((x) => !x.right)) {
            expect(c.why, `${p.id}.${k}`).toBeTruthy();
            expect(STORY.families[c.family], `${p.id}.${k}: ${c.family}`).toBeTruthy();
          }
        }
  });
  it('no line of a copy prints the answer of another hole', () => {
    const copies = [STORY.hook.problem, ...STORY.places.map((p) => p.set.copy)];
    for (const copy of copies) {
      const holes = holesOf(copy).filter((h) => /^-?[\d,]+$/.test(h));
      copy.lines.forEach((line, i) => {
        const shown = line.replace(/\[\[[^\]]*\]\]/g, ' ');
        const mine = (line.match(/\[\[[^\]]*\]\]/g) ?? []).map((h) => h.slice(2, -2));
        for (const h of holes)
          if (!mine.includes(h))
            expect(new RegExp(`(?<![\\d,])${h}(?![\\d,])`).test(shown), `line ${i}: ${h}`).toBe(false);
      });
    }
  });
});

describe('its numbers stand apart', () => {
  const stories = storiesOf({ exceptId: ID });
  const bank = readBank(ID);
  it('no pair of the story stands on one line of another story of the unit, or of the bank', () => {
    const pairs = [
      [HOOK.a, HOOK.aim],
      [HOOK.aim, HOOK.keeper],
      [HOOK.arrive, HOOK.keeper],
      [HOOK.keeper, HOOK.gap],
      [1.8, 2.8],
      [2.5, 3.5],
      [43, 9],
      [47, 63],
      [-47, -27],
      [31, -18],
      [18, 0.9],
      [0.4, 63],
      [66, 2.4],
      [2.6, 3.6],
      [-27, 27],
      [23, 44],
      [-26, 17],
      [-45, -31],
      [42, -31],
      [61, 30],
      [-28, -47],
      [37, 65],
      [34, 27],
      [-68, 27],
      [17, 3.5],
      [-51, 60],
      [9, 60],
      [-51, 17],
      [62, 3],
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
      expect(l.say, id).not.toMatch(/[$\\{}=<>+×÷−€&_;²^/☐|]|TODO|undefined|\d-\d|\d–\d|\bMme\b/);
      expect(l.screen, id).toBeTruthy();
      expect(l.screen.length, id).toBeLessThanOrEqual(400);
    }
  });
  it('a block, a distance and a unit are read the way they are said', () => {
    expect(spoken('le ballon attend 1,8 s puis glisse en 1 s')).toBe(
      'le ballon attend 1,8 seconde puis glisse en 1 seconde',
    );
    expect(spoken('$|49 - 39| = 10$')).toMatch(/^l’écart entre 49 et 39 est égal à 10$/);
    expect(spoken('Mme Lemoine : « Chaque lutin a ses propres scripts. »')).toBe(
      'Madame Lemoine: Chaque lutin a ses propres scripts.',
    );
    expect(spoken('le gardien en x = −63')).toBe('le gardien en x égal à moins 63');
    // a unit letter is never read inside a word
    expect(spoken('5 scripts, 3 sons')).toBe('5 scripts, 3 sons');
  });
});
