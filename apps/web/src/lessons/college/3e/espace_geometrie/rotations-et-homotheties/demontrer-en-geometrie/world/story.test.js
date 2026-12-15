// The story of « Le jour du déménagement »: playable by kit2d, its numbers re-computed by an oracle of its own — lengths
// by COORDINATES (a segment turned about its centre by cos/sin, a point of a slope found by intersecting two lines, a
// hypotenuse by the distance of two points), never the story's own rule —, its windows in order, its words kept for
// the window that names them, its numbers apart from every other story and from the bank, its voice clean.
import { describe, expect, it } from 'vitest';
import { collisions, readBank, storiesOf } from '../../../../../../common/gameworld/kit/authoring/test/bank';
import { holesOf } from '../../../../../../common/gameworld/kit2d/copy';
import { storyErrors } from '../../../../../../common/gameworld/kit2d/world2d';
import { CARDS, COMBLES_SET, MAGASIN_SET, RAMPE_SET, STORY, STRIPS } from './story';
import { spoken } from './voice';

const ID = 'demontrer-en-geometrie';
const place = (id) => STORY.places.find((p) => p.id === id);
const right = (list) => list.filter((c) => c.right).map((c) => c.text);
const r6 = (x) => Math.round(x * 1e6) / 1e6;

// ── the oracle: points of the plane ──
const dist = ([ax, ay], [bx, by]) => r6(Math.hypot(bx - ax, by - ay));
/** A point turned about a centre by `deg` degrees (counter-clockwise). */
const turn = ([px, py], [cx, cy], deg) => {
  const a = (deg * Math.PI) / 180;
  const [dx, dy] = [px - cx, py - cy];
  return [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)];
};
/** Where the vertical x = X cuts the line through p and q: its height. */
const heightAt = ([px, py], [qx, qy], X) => r6(py + ((qy - py) * (X - px)) / (qx - px));
/** The attic's section: A at the origin, M on the floor, E above M. */
const ATTIC = (S) => ({ A: [0, 0], M: [S.AM, 0], E: [S.AM, S.ME] });
const slopeAbove = (S, x) => {
  const { A, E } = ATTIC(S);
  return heightAt(A, E, x);
};

describe('the story', () => {
  it('holds everything a kit2d world needs', () => {
    expect(storyErrors(STORY)).toEqual([]);
  });
  it('three places, three windows in the order of the pack’s coach', () => {
    expect(STORY.places.map((p) => p.id)).toEqual(['magasin', 'rampe', 'combles']);
    expect(STORY.places.map((p) => p.module)).toEqual([1, 2, 3]);
    expect(Object.keys(STORY.windows)).toEqual(['donnees-et-propriete', 'on-sait-que-or-donc', 'remonter-la-question']);
    expect(STORY.places.map((p) => p.key)).toEqual(Object.keys(STORY.windows));
    for (const p of STORY.places) expect(p.name.length, p.name).toBeLessThanOrEqual(20);
    expect(Object.values(STORY.windows).map((w) => w.lab.kind)).toEqual(['etabli', 'rampe', 'toit']);
  });
  it('the opening question: the wardrobe’s diagonal is 225 cm, more than the 220 cm of the ceiling', () => {
    // the wardrobe lying: P at the origin, T on the floor, C above T; stood up about P, C goes to the vertical
    const P = [0, 0];
    const C = [216, 63];
    expect(dist(P, C)).toBe(225);
    const up = turn(C, P, 90 - (Math.atan2(63, 216) * 180) / Math.PI);
    expect(r6(up[0])).toBe(0);
    expect(r6(up[1])).toBe(225);
    expect(225).toBeGreaterThan(220);
    expect(STORY.hook.right).toBe('non');
    expect(holesOf(STORY.hook.problem)).toEqual(['rotation', '225', 'touche']);
  });
  it('the store: the desk, the shelves, the corner shelves, the TV arm, the nest of tables, the ladder shelf', () => {
    const S = MAGASIN_SET;
    // the desk's plateau turned a quarter turn about its hinge H: its tip goes 47 cm from the wall, short of 63 cm
    const H = [0, S.desk.hinge];
    // closed, the plateau stands up above the hinge; opened, it is turned a quarter turn clockwise
    const tip = turn([0, S.desk.hinge + S.desk.plateau], H, -90);
    expect(r6(tip[0])).toBe(47);
    expect(r6(tip[1])).toBe(74);
    expect(r6(tip[0])).toBeLessThan(S.desk.wardrobe);
    // the corner shelves: the third angles, by the sum of a triangle's angles
    expect([180 - 37 - 73, 180 - 37 - 70]).toEqual([70, 73]);
    // the TV arm turned 75° keeps 43 cm
    expect(dist([0, 0], turn([43, 0], [0, 0], S.tv.turn))).toBe(43);
    // the nest of tables: the small one is the big one by 0,85 from a corner
    expect(dist([0, 0], [0.85 * S.gigognes.big, 0])).toBe(S.gigognes.small);
    // the ladder shelf: tablets 57 and 72 at the ends of a 172 cm height, the straps cross at O
    const top = [
      [0, 172],
      [57, 172],
    ];
    const bottom = [
      [0, 0],
      [72, 0],
    ];
    // strap 1 from the top's left to the bottom's right, strap 2 from the top's right to the bottom's left
    const cross = (p1, p2, p3, p4) => {
      const d = (p2[0] - p1[0]) * (p4[1] - p3[1]) - (p2[1] - p1[1]) * (p4[0] - p3[0]);
      const t = ((p3[0] - p1[0]) * (p4[1] - p3[1]) - (p3[1] - p1[1]) * (p4[0] - p3[0])) / d;
      return [p1[0] + t * (p2[0] - p1[0]), p1[1] + t * (p2[1] - p1[1])];
    };
    const O = cross(top[0], bottom[1], top[1], bottom[0]);
    expect(r6(172 - O[1])).toBe(S.echelle.o);
    expect(r6(dist(O, top[0]) / dist(O, bottom[1]))).toBe(r6(57 / 72));
    // the shelves and the shoe rack: a tablet tilted by 1,5° is not parallel
    expect([S.shelves.tablet, S.shelves.gap, S.shoe.tilt]).toEqual([59, 31, 1.5]);
    // the copy
    expect(holesOf(place('magasin').set.copy)).toEqual(['2', 'ne sert pas', 'perpendiculaires', 'parallèles']);
    for (const k of ['dire1', 'dire2', 'trapList', 'remiList'])
      expect(right(place('magasin').set[k]), k).toHaveLength(1);
  });
  it('the ramp: the block is 54 cm high (Thalès on coordinates), Rémi’s fiches break where the story says', () => {
    const S = RAMPE_SET;
    // R at the origin, F on the floor at RF, T above F at TF: the ramp is the line RT
    const R = [0, 0];
    const T = [S.RF, S.TF];
    expect(heightAt(R, T, S.RD)).toBe(54);
    expect(S.CD).toBe(54);
    // the copy: 69 over 230, the block at 130 cm
    expect(heightAt(R, [230, 69], 130)).toBe(39);
    expect(holesOf(place('rampe').set.copy)).toEqual(['perpendiculaires', 'parallèles', 'le théorème de Thalès', '39']);
    // the strips: every role is one of three, the proof of the block uses perp then Thalès
    expect(new Set(Object.values(STRIPS).map((s) => s.role))).toEqual(new Set(['data', 'prop', 'conc']));
    // the mirror's fiche convinces, the neighbour's breaks at « Or » (no parallels given), the shelf's at « On sait que »
    const F = place('rampe').set.fiches;
    expect(F.map((f) => f.breaks)).toEqual(['aucune', 'or', 'sait', 'aucune']);
    expect(F[0].lines[0]).toContain('41');
    expect(F[2].lines[0]).toContain(F[2].lines[2].replace('Donc ', '').replace('.', ''));
    for (const f of F) expect(f.lines).toHaveLength(3);
    for (const k of ['dire1', 'dire2', 'trapList', 'remiList']) expect(right(place('rampe').set[k]), k).toHaveLength(1);
  });
  it('the attic: HK = 76 cm, the hatch of 77 cm knocks; the other side, the knee wall, the predictions, the reverse', () => {
    const S = COMBLES_SET;
    expect(slopeAbove(S, S.AH)).toBe(76);
    expect(S.hatch).toBeGreaterThan(76);
    // the hatch turned about H: its tip meets the slope before standing up — the angle where it touches
    const H = [S.AH, 0];
    let knock = null;
    for (let a = 0; a <= 90 && knock === null; a += 0.01) {
      const tip = turn([S.AH + S.hatch, 0], H, a);
      if (tip[1] >= slopeAbove(S, tip[0])) knock = a;
    }
    expect(knock).toBeGreaterThan(85);
    expect(knock).toBeLessThan(90);
    // the other side: 172 cm from A, 137,6 cm of room
    expect(slopeAbove(S, S.other)).toBe(137.6);
    // the knee wall at 155 cm: 124 cm of room; the desk closed: 74 + 47 = 121 cm, 3 cm of margin
    expect(slopeAbove(S, S.wall)).toBe(124);
    expect(S.hinge + S.plateau).toBe(121);
    expect(124 - 121).toBe(3);
    // the predictions: the room above each hinge, and whether its hatch knocks
    expect(S.predict.map((c) => slopeAbove(S, c.at))).toEqual([92, 62, 108]);
    expect(S.predict.map((c) => slopeAbove(S, c.at) < c.hatch)).toEqual([false, true, false]);
    // the reverse: where the room is exactly 77 cm
    expect(slopeAbove(S, S.reverse)).toBe(77);
    // the broken roof: A to B straight, then bent; above 95 cm the pole reads 85,5 cm
    expect(heightAt([0, 0], [S.bend.x, S.bend.y], S.AH)).toBe(85.5);
    expect(r6(S.bend.y / S.bend.x)).not.toBe(r6(S.ME / S.AM));
    // Rémi's slip: the quotient upside down
    expect(r6((95 * 275) / 220)).toBe(S.remi);
    // the copy: Nils’s roof 230 over 290, the hinge at 87, the hatch of 66
    expect(heightAt([0, 0], [290, 230], 87)).toBe(69);
    expect(66).toBeLessThan(69);
    expect(holesOf(place('combles').set.copy)).toEqual(['(AM)', '69', 'rotation', 'ne touche pas']);
    expect(right(place('combles').set.hkCards)).toHaveLength(2);
    for (const k of ['hatchCards', 'parCards', 'compareList', 'dire1', 'dire2', 'trapList', 'remiList'])
      expect(right(place('combles').set[k]), k).toHaveLength(1);
    expect(place('combles').set.pickList.filter((p) => p.right)).toHaveLength(2);
  });
  it('the windows’ examples, the check-up’s and the last round’s questions are right', () => {
    // check-up: Pythagoras 3,3 and 5,6; the homothety 2,5 × 3,8; Thalès MN
    expect(dist([0, 0], [3.3, 5.6])).toBe(6.5);
    expect(r6(2.5 * 3.8)).toBe(9.5);
    expect(heightAt([0, 0], [13.8, 11.7], 4.6)).toBe(3.9);
    expect(heightAt([0, 0], [13.8, 11.7], 13.8 - 4.6)).toBe(7.8);
    expect(r6((11.7 * 13.8) / 4.6)).toBe(35.1);
    expect(STORY.check.questions.map((q) => q.right)).toEqual([
      "$OA' = OA$",
      'parallèles',
      '$6{,}5$ m',
      '$9{,}5$ cm',
      '$3{,}9$',
    ]);
    // the last round
    expect(dist([0, 0], turn([8.7, 0], [0, 0], 63))).toBe(8.7);
    expect(r6(8.5 / 6.8)).toBe(1.25);
    expect(STORY.rush.questions.map((q) => q.right)).toEqual([
      '8,7 cm',
      'une propriété',
      '1,25',
      'de donnée à l’étape suivante',
      'les longueurs, les angles et les aires',
    ]);
    expect(STORY.rush.sort.map((n) => right(n.choices)[0])).toEqual([
      'convaincante',
      'pas convaincante',
      'convaincante',
      'pas convaincante',
    ]);
    // the windows' exam answers: 54 and 76
    expect(STORY.windows['on-sait-que-or-donc'].exam.answer.join(' ')).toContain('CD = 54');
    expect(STORY.windows['remonter-la-question'].exam.answer.join(' ')).toContain('= 76');
    expect(Object.keys(CARDS)).toEqual(['rot', 'homo', 'perp', 'thales', 'semblables', 'somme']);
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
      for (const v of Object.values(p.set))
        if (Array.isArray(v) && v[0]?.text)
          for (const c of v.filter((x) => !x.right && 'why' in x)) expect(c.why.length).toBeGreaterThan(10);
  });
  it('every formula of the story is KaTeX: no bare calculation outside the dollars', () => {
    const texts = [];
    const walk = (v) => {
      if (typeof v === 'string') texts.push(v);
      else if (typeof v === 'function') texts.push(String(v(12.5, 3)), String(v({ at: 95, hatch: 77 })));
      else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => k !== 'formula' && walk(x));
    };
    walk({ ...STORY, voice: null });
    for (const t of texts) {
      const plain = t.split(/\$[^$]*\$/).join(' ');
      expect(plain, t).not.toMatch(/\d\s*[=÷]\s*\d|\d\s*×\s*\d|\\[a-z]+/);
      expect(t.split('$').length % 2, t).toBe(1);
      for (const f of t.match(/\$[^$]*\$/g) ?? []) expect(f, t).not.toMatch(/’/);
    }
  });
  it('never the word « faux », no money, no brand', () => {
    const all = JSON.stringify({ ...STORY, voice: null });
    expect(/\bfaux\b|\bfausse\b/i.test(all)).toBe(false);
    expect(/€|euro|prix|\bpay/i.test(all)).toBe(false);
  });
  it('a word is not said before the window that names it', () => {
    const say = (talk) => Object.values(talk).filter((t) => typeof t === 'string');
    for (const t of say(STORY.talk.magasin)) expect(/donnée|hypothèse|conclusion/i.test(t), t).toBe(false);
    for (const t of [...say(STORY.talk.magasin), ...say(STORY.talk.rampe)])
      expect(/démonstration|étape/i.test(t), t).toBe(false);
    for (const p of Object.values(STORY.talk)) for (const t of say(p)) expect(/remonter/i.test(t), t).toBe(false);
  });
});

describe('its numbers stand apart', () => {
  const stories = storiesOf({ exceptId: ID });
  const bank = readBank(ID);
  // the rule D12: a pair of numbers both ≥ 10 of the world must not stand on one line of another story or of the bank
  it('no pair of the world (both numbers ≥ 10) stands on one line of another story or of the bank', () => {
    const pairs = [
      [216, 63],
      [216, 225],
      [225, 220],
      [47, 63],
      [47, 74],
      [74, 83],
      [59, 31],
      [37, 73],
      [37, 70],
      [43, 75],
      [62, 52.7],
      [57, 72],
      [172, 76],
      [74, 185],
      [185, 135],
      [135, 54],
      [74, 54],
      [69, 230],
      [230, 130],
      [130, 39],
      [220, 275],
      [275, 95],
      [95, 76],
      [77, 76],
      [115, 92],
      [77.5, 62],
      [135, 108],
      [96.25, 77],
      [145, 130.5],
      [85.5, 77],
      [118.75, 95],
      [230, 290],
      [290, 87],
      [66, 69],
      [172, 137.6],
      [155, 124],
      [121, 124],
      [13.8, 11.7],
      [11.7, 35.1],
    ].filter((p) => p.every((n) => Math.abs(n) >= 10));
    expect(pairs.length).toBeGreaterThanOrEqual(30);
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
      expect(l.say, id).not.toMatch(/[$\\{}=<>+×÷−€&_;²³°^/[\]⊾⊙∥]|TODO|undefined|\d-\d|\bMme\b|parenthèse/);
      expect(l.screen, id).toBeTruthy();
      expect(l.say.length, id).toBeLessThanOrEqual(400);
    }
  });
  it('a line, a segment, an angle, a quotient and a unit are read the way they are said', () => {
    expect(spoken('$(CD) \\perp (RF)$')).toBe('la droite C D est perpendiculaire à la droite R F');
    expect(spoken('$(CD) \\parallel (TF)$')).toBe('la droite C D est parallèle à la droite T F');
    expect(spoken('$\\widehat{ABD} = 90^\\circ$')).toBe('l’angle A B D est égal à 90 degrés');
    expect(spoken('$\\dfrac{RD}{RF} = \\dfrac{CD}{TF}$')).toBe('R D sur R F est égal à C D sur T F');
    expect(spoken('$[PC]$ mesure 225 cm et 1 cm')).toBe('le segment P C mesure 225 centimètres et 1 centimètre');
    expect(spoken("$OA' = OA$")).toBe('O A prime est égal à O A');
    // a unit letter never inside a word
    expect(spoken('Il a 2 cmd.')).toBe('Il a 2 cmd.');
  });
});
