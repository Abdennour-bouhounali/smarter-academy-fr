// The story of « Les carreaux de ciment »: playable by kit2d, its numbers re-computed by an oracle of its own, its
// windows in order, its words in their place, its numbers apart from the chapter's other stories and from the bank,
// its voice clean.
import { describe, expect, it } from 'vitest';
import { collisions, readBank, storiesOf } from '../../../../../../common/gameworld/kit/authoring/test/bank';
import { holesOf } from '../../../../../../common/gameworld/kit2d/copy';
import { storyErrors } from '../../../../../../common/gameworld/kit2d/world2d';
import { HOOK, MUR, ROSACE, STORY } from './story';
import { spoken, unitsSpoken } from './voice';

const ID = 'frises-pavages-rosaces';
// a function of `talk` is called with numbers
const ARG = Object.assign(new Number(2), { v: 2, a: 3, n: 5 });
const place = (id) => STORY.places.find((p) => p.id === id);
// ── an oracle of its own: points moved by matrices of cos / sin, in radians, rounded to the hundredth of a millimetre;
// two figures « lie on each other » when every point of one has a point of the other at less than 0,01 cm. No helper of
// the world (field.js) is used here ──
const R = (x) => Math.round(x * 1000) / 1000 + 0;
const rad = (d) => (d * Math.PI) / 180;
const turn = ([x, y], d, [cx, cy] = [0, 0]) => [
  R(cx + (x - cx) * Math.cos(rad(d)) - (y - cy) * Math.sin(rad(d))),
  R(cy + (x - cx) * Math.sin(rad(d)) + (y - cy) * Math.cos(rad(d))),
];
const mirror = ([x, y], [ax, ay], [bx, by]) => {
  // the reflection about the line AB: by its angle θ, p → A + R(2θ) · conj(p − A)
  const t = Math.atan2(by - ay, bx - ax);
  const [u, v] = [x - ax, y - ay];
  return [R(ax + u * Math.cos(2 * t) + v * Math.sin(2 * t)), R(ay + u * Math.sin(2 * t) - v * Math.cos(2 * t))];
};
const same = (A, B) =>
  A.length === B.length &&
  A.every((p) => B.some((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.01)) &&
  B.every((p) => A.some((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.01));
// the flag of the wall: a pole from (5 ; 3) to (7 ; 17), a pennant to (15 ; 13) — and the trap's, to (13 ; 13)
const FLAG = [
  [5, 3],
  [7, 3],
  [7, 9],
  [15, 13],
  [7, 17],
  [5, 17],
];
const SHORT = FLAG.map((p, i) => (i === 3 ? [13, 13] : p));
const square = (s, [cx, cy] = [10, 10]) => [
  [cx - s / 2, cy - s / 2],
  [cx + s / 2, cy - s / 2],
  [cx + s / 2, cy + s / 2],
  [cx - s / 2, cy + s / 2],
];
const motif1 = (c) =>
  c.motif === 'square' ? square(c.side) : FLAG.map(([x, y]) => [x + 20 * c.from[0], y + 20 * c.from[1]]);
const play = (m, P) =>
  P.map((p) =>
    m.kind === 'slide'
      ? [p[0] + m.v[0], p[1] + m.v[1]]
      : m.kind === 'reflect'
        ? mirror(p, m.a, m.b)
        : m.kind === 'rotate'
          ? turn(p, m.deg, m.c)
          : [R(m.c[0] + m.k * (p[0] - m.c[0])), R(m.c[1] + m.k * (p[1] - m.c[1]))],
  );
const inside = (c, P) => P.every(([x, y]) => x >= 0 && x <= c.w && y >= 0 && y <= c.h);
// where a flag points: from the middle of its pole to its pennant's tip
const points = (P) => {
  const mid = [(P[0][0] + P[1][0] + P[4][0] + P[5][0]) / 4, (P[0][1] + P[1][1] + P[4][1] + P[5][1]) / 4];
  const [dx, dy] = [R(P[3][0] - mid[0]), R(P[3][1] - mid[1])];
  return Math.abs(dx) >= Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)];
};
// a rosace of n kite petals, its points on circles of 44, 160 and 292 px: it comes back on itself at angle a
const kite = (n) => {
  const w = Math.min(40, 160 * Math.tan(Math.PI / n) * 0.78);
  return [
    [44, 0],
    [160, w],
    [292, 0],
    [160, -w],
  ];
};
const rosace = (n, motif = kite(n)) =>
  Array.from({ length: n }, (_, i) => motif.map((p) => turn(p, 90 + (360 * i) / n))).flat();
const near = (A, B) =>
  A.every((p) => B.some((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1)) &&
  B.every((p) => A.some((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1));
const backAt = (n, a, motif) =>
  near(
    rosace(n, motif).map((p) => turn(p, a)),
    rosace(n, motif),
  );
const foldAt = (n, a, motif) =>
  near(
    rosace(n, motif).map((p) => mirror(p, [0, 0], turn([100, 0], a))),
    rosace(n, motif),
  );
// stamps: turned by a, stamped until one lands on the first (it closes) or passes a whole turn
const stamps = (a) => {
  for (let k = 1; k < 400; k += 1) {
    if (Math.abs(k * a - 360) < 1e-9) return { n: k, closes: true };
    if (k * a > 360) return { n: k, closes: false, over: k * a };
  }
  return null;
};

describe('the story', () => {
  it('holds everything a kit2d world needs', () => {
    expect(storyErrors(STORY)).toEqual([]);
  });
  it('three places, three windows in the order of the pack’s coach', () => {
    expect(STORY.places.map((p) => p.id)).toEqual(['mur', 'rosace', 'sol']);
    expect(STORY.places.map((p) => p.module)).toEqual([1, 2, 3]);
    expect(Object.keys(STORY.windows)).toEqual(['reconnaitre', 'rosace', 'construire']);
    expect(STORY.places.map((p) => p.key)).toEqual(['reconnaitre', 'rosace', 'construire']);
    expect(Object.values(STORY.windows).map((w) => w.lab.kind)).toEqual(['calque', 'rosace', 'tampon']);
    for (const p of STORY.places) expect(p.name.length, p.name).toBeLessThanOrEqual(22);
  });
  it('the opening question: 360 ÷ 9 = 40°; 45° closes with 8 petals, 9° with 40; the copy', () => {
    expect(360 / HOOK.n).toBe(HOOK.alpha);
    expect(stamps(40)).toEqual({ n: 9, closes: true });
    expect(stamps(45)).toEqual({ n: 8, closes: true });
    expect(stamps(9)).toEqual({ n: 40, closes: true });
    expect(STORY.hook.right).toBe('quarante');
    expect(holesOf(STORY.hook.problem)).toEqual(['la rotation de centre O', '40', '80']);
    expect(2 * 40).toBe(80);
  });
  it('le mur: every sample lies on its motif 2 by its move, and by no other; the flags point as the verdicts say', () => {
    const S = place('mur').set;
    // the frieze: four flags a tile apart; the tracing slid 20 cm covers motif 2
    const f1 = motif1(S.frise);
    expect(
      same(
        play(S.frise.move, f1),
        f1.map(([x, y]) => [x + 20, y]),
      ),
    ).toBe(true);
    expect(inside(S.frise, play(S.frise.move, f1))).toBe(true);
    // the floor sample: right, then down — both inside
    let p = motif1(S.sol);
    for (const m of S.sol.moves) {
      p = play(m, p);
      expect(inside(S.sol, p)).toBe(true);
    }
    expect(
      same(
        p,
        FLAG.map(([x, y]) => [x + 20, y]),
      ),
    ).toBe(true);
    // the four samples, the predictions, the reverse: motif 2 inside its panel; a slide never covers it
    for (const c of [...S.samples, ...S.predict, S.reverse]) {
      const a = motif1(c);
      const b = play(c.move, a);
      expect(inside(c, a), c.id).toBe(true);
      expect(inside(c, b), c.id).toBe(true);
      expect(same(a, b), c.id).toBe(false);
      if (c.motif !== 'square') {
        const d = [b[0][0] - a[0][0], b[0][1] - a[0][1]];
        expect(
          same(
            a.map(([x, y]) => [x + d[0], y + d[1]]),
            b,
          ),
          `${c.id}: a slide does not cover it`,
        ).toBe(false);
      }
    }
    // the mirror: slid onto it, the flag points right; on the wall, left (Enzo's tracing)
    const m = S.samples.find((c) => c.id === 'miroir');
    expect(points(motif1(m).map(([x, y]) => [x + S.enzo.slide[0], y + S.enzo.slide[1]]))).toEqual([1, 0]);
    expect(points(play(m.move, motif1(m)))).toEqual([-1, 0]);
    // the half-turn is the rotation of 180° and the central symmetry: (x ; y) → (40 − x ; 40 − y)
    const h = S.samples.find((c) => c.id === 'demi');
    expect(
      same(
        play(h.move, motif1(h)),
        motif1(h).map(([x, y]) => [40 - x, 40 - y]),
      ),
    ).toBe(true);
    expect(h.names).toEqual(['centrale', 'rotation']);
    // the nested tile: 5,5 cm → 11 cm, an area × 4; its centre stays
    const g = S.samples.find((c) => c.id === 'gigogne');
    const big = play(g.move, motif1(g));
    expect(R(big[1][0] - big[0][0])).toBe(11);
    expect(R(11 * 11)).toBe(R(4 * 5.5 * 5.5));
    // the trap: the short flag mirrored — the mirrored flag does not cover it, nor does any of the tracing's moves
    const t = motif1(S.trap);
    const two = play(S.trap.move, SHORT);
    expect(same(play(S.trap.move, t), two)).toBe(false);
    for (const deg of [0, 90, 180, 270])
      for (const c of [
        [20, 10],
        [10, 10],
        [20, 0],
      ])
        expect(
          same(
            t.map((q) => turn(q, deg, c)),
            two,
          ),
        ).toBe(false);
    // the copy: F1 onto F3 and F4
    expect(holesOf(S.copy)).toEqual(['la translation qui envoie A sur B', '40', '60']);
    expect([2 * MUR.copy.tile, 3 * MUR.copy.tile]).toEqual([40, 60]);
  });
  it('la rosace: the clicks, the axes, the typed angles, the predictions, the reverse, the pinwheel, the copy', () => {
    const S = place('rosace').set;
    // 8 petals: back at 45° and its multiples, never between
    expect(backAt(S.first, 45)).toBe(true);
    expect(backAt(S.first, 90)).toBe(true);
    for (const a of [10, 22.5, 30, 40, 50, 60, 65]) expect(backAt(S.first, a), String(a)).toBe(false);
    // its 8 axes: every 22,5° through O; none at 10° or 30°
    const axes = [];
    for (let a = 0; a < 180; a += 7.5) if (foldAt(S.first, a)) axes.push(a);
    expect(axes).toEqual([0, 22.5, 45, 67.5, 90, 112.5, 135, 157.5]);
    expect(S.axesFound).toBeLessThan(axes.length);
    // 6 and 5 petals: 60° and 72°; 65° falls between
    expect(S.typed.map((n) => 360 / n)).toEqual([60, 72]);
    expect(backAt(6, 60)).toBe(true);
    expect(backAt(5, 72)).toBe(true);
    expect(backAt(6, 65)).toBe(false);
    expect(S.predict.map((n) => 360 / n)).toEqual([30, 20]);
    for (const n of S.predict) expect(backAt(n, 360 / n)).toBe(true);
    // the reverse: every 18° → 20 petals
    expect(360 / S.reverse.every).toBe(20);
    expect(backAt(20, 18)).toBe(true);
    // the pinwheel: 4 arms, back at 90°, no fold works
    const ARM = [
      [44, 0],
      [292, 0],
      [210, 84],
    ];
    expect(backAt(S.moulin, 90, ARM)).toBe(true);
    for (let a = 0; a < 180; a += 7.5) expect(foldAt(S.moulin, a, ARM), String(a)).toBe(false);
    // the copy
    expect(holesOf(S.copy)).toEqual(['20', '$O$', '18']);
    expect(360 / ROSACE.copy.n).toBe(20);
  });
  it('le sol: 22,5° closes with 16, Enzo’s 65° overlaps at 390°, 40° with 9, the predictions, the reverse, the chain', () => {
    const S = place('sol').set;
    expect(360 / S.petals).toBe(22.5);
    expect(stamps(22.5)).toEqual({ n: 16, closes: true });
    expect(stamps(S.enzo)).toEqual({ n: 6, closes: false, over: 390 });
    expect(5 * S.enzo).toBe(325);
    expect(stamps(360 / S.nine)).toEqual({ n: 9, closes: true });
    expect(S.predict.map((c) => stamps(c.a))).toEqual([
      { n: 8, closes: true },
      { n: 6, closes: false, over: 420 },
      { n: 10, closes: true },
    ]);
    expect(stamps(360 / S.reverse.n)).toEqual({ n: 20, closes: true });
    expect(360 / S.reverse.n).toBe(18);
    expect(petal(S.chain.k * S.chain.a, 9)).toBe(3);
    expect(stamps(S.enzoN)).toEqual({ n: 40, closes: true });
    // the pin a node away (10 cm): the flower turns about another point
    expect(Math.hypot(...S.off) * 10).toBe(10);
    expect(holesOf(S.copy)).toEqual(['40', '8', '3']);
  });
  it('the petal that passes the turn is named by its rank: n steps laid, the (n + 1)-th past the turn', () => {
    const ORD = { 6: 'sixième', 7: 'septième' };
    const all = JSON.stringify(STORY);
    expect(ORD[stamps(place('sol').set.enzo).n + 1]).toBe('septième');
    expect(all).toContain(`le ${ORD[stamps(65).n + 1]} pétale chevauche le premier`);
    expect(all).toContain(`Le ${ORD[stamps(65).n + 1]} pétale chevauche le premier`);
    expect(all).toContain(`le ${ORD[stamps(75).n + 1]} pétale dépasse le tour`);
  });
  it('the check-up, the last round and the sort are right', () => {
    expect(360 / 12).toBe(30);
    expect(360 / 72).toBe(5);
    expect(4 * 72).toBeLessThan(360);
    expect(stamps(75)).toEqual({ n: 5, closes: false, over: 375 });
    expect(4 * 75).toBeLessThan(360);
    expect(backAt(6, 60)).toBe(true);
    expect(backAt(8, 45)).toBe(true);
  });
  it('every question has ONE right answer and two wrong ones, each with its reason, never the right one among them', () => {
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
          const r = v.find((c) => c.right).text;
          for (const c of v.filter((x) => !x.right)) {
            expect(c.text).not.toBe(r);
            expect(c.why.length).toBeGreaterThan(10);
          }
        }
  });
  it('no copy line prints the answer of another hole', () => {
    const copies = [STORY.hook.problem, ...STORY.places.map((p) => p.set.copy)];
    expect(copies).toHaveLength(4);
    for (const c of copies) {
      const holes = holesOf(c).filter((h) => /^[\d,−]+$/.test(h) && h.length > 1);
      for (const [i, l] of c.lines.entries()) {
        const printed = l.replace(/\[\[[^\]]*\]\]/g, ' ').replace(/\\,|\s|\{,\}/g, (m) => (m === '{,}' ? ',' : ''));
        for (const h of holes)
          if (!holesOf({ lines: [l] }).includes(h))
            expect(printed.includes(h), `line ${i} « ${l} » prints ${h}`).toBe(false);
      }
    }
  });
  it('« rosace » is not said before place 2, « pavage » not before window 1', () => {
    const texts = (...list) => {
      const out = [];
      const walk = (v) => {
        if (typeof v === 'string') out.push(v);
        else if (typeof v === 'function') out.push(String(v(ARG, 3, 4)));
        else if (v && typeof v === 'object') Object.values(v).forEach(walk);
      };
      list.forEach(walk);
      return out.join(' ').toLowerCase();
    };
    const early = texts(STORY.hello, STORY.hook, STORY.check, STORY.talk.mur, { ...place('mur').set, copy: null });
    expect(early).not.toMatch(/rosace/);
    expect(early).not.toMatch(/pavage/);
    expect(texts(STORY.talk)).not.toMatch(/pavage/);
  });
  it('every formula of the story is KaTeX: no bare calculation outside the dollars', () => {
    const texts = [];
    const walk = (v) => {
      if (typeof v === 'string') texts.push(v);
      else if (typeof v === 'function') texts.push(String(v(ARG, 3, 4, 5)));
      else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => k !== 'formula' && walk(x));
    };
    walk({ ...STORY, voice: null });
    for (const t of texts) {
      const plain = t.split(/\$[^$]*\$/).join(' ');
      expect(plain, t).not.toMatch(/\d\s*[=×÷]\s*\d|\d\s+[-+]\s+\d|\\[a-z]+|undefined|NaN/);
      expect(t.split('$').length % 2, t).toBe(1);
    }
  });
  it('never the word « faux »', () => {
    expect(/\bfaux\b|\bfausse\b/i.test(JSON.stringify({ ...STORY, voice: null }))).toBe(false);
  });
});

/** The petal reached from petal 1 by a turn of `a` in a rosace of n petals. */
function petal(a, n) {
  return 1 + Math.round(a / (360 / n));
}

describe('its numbers stand apart', () => {
  const stories = storiesOf({ exceptId: ID });
  const bank = readBank(ID);
  // the design's rule D12: a pair of two numbers ≥ 10 the story plays never stands on one line of the bank or of the
  // chapter's other stories (n ↔ 360 ÷ n is the lesson's own fact: left out, as the design says)
  const pairs = [
    [16, 22.5],
    [65, 325],
    [65, 390],
    [70, 420],
    [40, 80],
    [20, 40],
    [40, 60],
    [75, 375],
    [12, 18],
  ].filter((p) => p.every((n) => Math.abs(n) >= 10));
  it('compares with the chapter’s other stories only', () => {
    for (const s of stories) expect(s.file).toMatch(/rotations-et-homotheties\//);
  });
  it('no pair of the world (both numbers ≥ 10) stands on one line of another story or of the bank', () => {
    expect(pairs.length).toBeGreaterThanOrEqual(8);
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
  it('every fixed sentence is voiced, read aloud without a formula sign or a written unit', () => {
    expect(lines.length).toBeGreaterThan(60);
    for (const [id, l] of lines) {
      expect(l.say, id).toBeTruthy();
      expect(l.say, id).not.toMatch(/[$\\{}=<>+×÷−€&_;²³^/°↻↺']|TODO|undefined|\d-\d/);
      expect(l.say, id).not.toMatch(/\d\s?(km|m|cm|dm|mm)(?![\p{L}])/u);
      expect(l.screen, id).toBeTruthy();
    }
  });
  it('a unit, a sens and a formula are read the way they are said', () => {
    expect(unitsSpoken('$20$ cm de côté')).toBe('$20$ cm de côté');
    expect(unitsSpoken('20 cm de côté')).toBe('20 centimètres de côté');
    expect(unitsSpoken('1 cm')).toBe('1 centimètre');
    expect(unitsSpoken('les centimes')).toBe('les centimes');
    expect(spoken('$360^\\circ \\div n$')).toBe('360 degrés divisé par n');
    expect(spoken('$\\alpha = 360^\\circ \\div n$')).toBe('alpha égale 360 degrés divisé par n');
    expect(spoken('$n - 1$ fois')).toBe('n moins 1 fois');
    expect(spoken('$F_2$ est l’image de $F_1$')).toBe('F 2 est l’image de F 1');
    expect(spoken("$O$ est le milieu de $[AA']$")).toBe('O est le milieu de A A prime');
    expect(spoken('un quart de tour ↻ autour du coin $O$.')).toBe(
      'un quart de tour dans le sens des aiguilles d’une montre autour du coin O.',
    );
    expect(spoken('$22{,}5^\\circ$')).toBe('22,5 degrés');
    for (const l of Object.values(STORY.voice.lines)) expect(l.say).not.toMatch(/ètres?ètre|mètres? mètre/);
  });
});
