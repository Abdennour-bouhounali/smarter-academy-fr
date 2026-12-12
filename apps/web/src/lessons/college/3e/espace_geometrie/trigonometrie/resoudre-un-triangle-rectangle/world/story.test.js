// The story of « Le chantier du préau »: playable by kit2d, its numbers re-computed by an oracle of its own, its windows
// in order, its numbers apart from the chapter's other stories and from the bank, its copies giving nothing away, its
// voice clean.
import { describe, expect, it } from 'vitest';
import { collisions, readBank, storiesOf } from '../../../../../../common/gameworld/kit/authoring/test/bank';
import { holesOf, parseCopyLine } from '../../../../../../common/gameworld/kit2d/copy';
import { storyErrors } from '../../../../../../common/gameworld/kit2d/world2d';
import { DEC, FER, GAB, OPEN, STORY } from './story';
import { spoken } from './voice';

const ID = 'resoudre-un-triangle-rectangle';
const place = (id) => STORY.places.find((p) => p.id === id);
const right = (list) => list.filter((c) => c.right).map((c) => c.text);

// ── an oracle of its own: the sine by its series, the cosine and tangent from it, an angle found by bisection, a square
//    root by Newton — no Math.sin, no Math.asin, no Math.sqrt ──
const PI = 3.141592653589793;
const sinO = (deg) => {
  const x = (deg * PI) / 180;
  let term = x;
  let sum = x;
  for (let n = 1; n < 20; n += 1) {
    term *= (-x * x) / (2 * n * (2 * n + 1));
    sum += term;
  }
  return sum;
};
const cosO = (deg) => sinO(90 - deg);
const tanO = (deg) => sinO(deg) / cosO(deg);
/** The angle (0..90°) whose function f gives v — bisection. */
const angleO = (f, v) => {
  let [lo, hi] = [0, 90];
  const up = f(60) > f(30);
  for (let i = 0; i < 80; i += 1) {
    const mid = (lo + hi) / 2;
    if (f(mid) < v === up) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
};
const rootO = (a) => {
  let x = a > 1 ? a : 1;
  for (let i = 0; i < 60; i += 1) x = (x + a / x) / 2;
  return x;
};
const to = (x, step) => Math.round(x / step) * step;
const t10 = (x) => Math.round(x * 10) / 10;
const t1 = (x) => Math.round(x);
/** Far from a half at its precision: a rounding that a slip of the calculator cannot change. */
const clean = (x, step) => Math.abs(x / step - Math.floor(x / step) - 0.5) > 0.05;

describe('the story', () => {
  it('holds everything a kit2d world needs', () => {
    expect(storyErrors(STORY)).toEqual([]);
  });
  it('three places, three windows in the order of the pack’s coach', () => {
    expect(STORY.places.map((p) => p.id)).toEqual(['gabarits', 'decoupe', 'ferme']);
    expect(STORY.places.map((p) => p.module)).toEqual([1, 2, 3]);
    expect(Object.keys(STORY.windows)).toEqual(['outil', 'resoudre', 'accoles']);
    expect(STORY.places.map((p) => p.key)).toEqual(['outil', 'resoudre', 'accoles']);
    for (const p of STORY.places) expect(p.name.length, p.name).toBeLessThanOrEqual(16);
  });
  it('the opening question: SH ≈ 1,27 m, the petit pan ≈ 2,2 m (also from 1,27); the sines swapped ≈ 4,1', () => {
    const SH = OPEN.grand * sinO(OPEN.a);
    expect(to(SH, 0.01)).toBeCloseTo(1.27, 9);
    expect(t10(SH / sinO(OPEN.b))).toBe(2.2);
    expect(t10(1.27 / sinO(OPEN.b))).toBe(2.2);
    expect(t10((OPEN.grand * sinO(OPEN.b)) / sinO(OPEN.a))).toBe(4.1);
    expect(clean(SH, 0.01) && clean(SH / sinO(OPEN.b), 0.1)).toBe(true);
    expect(STORY.hook.right).toBe('deux');
    expect(holesOf(STORY.hook.problem)).toEqual([
      'sin',
      '1,27',
      'un côté commun aux deux triangles',
      'sin',
      '2,2',
      '2,2',
    ]);
    // the drawn roof: AH ≈ 2,72 m, HB ≈ 1,81 m
    expect(t10(OPEN.grand * cosO(OPEN.a))).toBe(2.7);
    expect(to(SH / tanO(OPEN.b), 0.01)).toBeCloseTo(1.81, 9);
  });
  it('the jigs: the auvent √1,59 ≈ 1,3 (0,3 a gap, 1,6 the root forgotten); 1,0; 19°; the predictions; Malo; the copy', () => {
    const S = place('gabarits').set;
    expect(to(2.8 ** 2 - 2.5 ** 2, 0.01)).toBeCloseTo(1.59, 9);
    expect(t10(rootO(2.8 ** 2 - 2.5 ** 2))).toBe(S.auvent.right);
    expect(t10(2.8 - 2.5)).toBe(S.auvent.gap);
    expect(t10(2.8 ** 2 - 2.5 ** 2)).toBe(S.auvent.root);
    expect(t10(3 * sinO(20))).toBe(S.appentis.right);
    expect(t1(angleO(tanO, 1.4 / 4))).toBe(S.pignon.right);
    expect(S.predict.map((c) => c.right)).toEqual([
      t10(5 * cosO(15)),
      t10(rootO(2 ** 2 + 0.9 ** 2)),
      t10(1.2 / tanO(28)),
      t1(angleO(sinO, 0.8 / 2)),
    ]);
    expect(S.predict.map((c) => c.jig)).toEqual(['cos', 'pyth', 'tan', 'sin']);
    expect(rootO(2 ** 2 - 1.6 ** 2)).toBeCloseTo(S.malo.right, 9);
    for (const x of [rootO(1.59), 3 * sinO(20), 5 * cosO(15), rootO(4.81), 1.2 / tanO(28)])
      expect(clean(x, 0.1), `${x}`).toBe(true);
    for (const x of [angleO(tanO, 0.35), angleO(sinO, 0.4)]) expect(clean(x, 1), `${x}`).toBe(true);
    expect(holesOf(S.copy)).toEqual(['le théorème de Pythagore', '0,64', '0,8']);
    expect(to(1.7 ** 2 - 1.5 ** 2, 0.01)).toBeCloseTo(0.64, 9);
    expect(rootO(0.64)).toBeCloseTo(0.8, 9);
    expect(right(S.dire1)).toHaveLength(1);
  });
  it('the cutting bench: 93, 285, 72; 197, 24°, 66°; the predictions; 21°; the trap 154, 112 against 111; Malo; the copy', () => {
    const S = place('decoupe').set;
    expect(t1(300 * sinO(18))).toBe(93);
    expect(t1(300 * cosO(18))).toBe(285);
    expect(t1(rootO(300 ** 2 - 93 ** 2))).toBe(285); // also from the rounded 93
    expect(t1(rootO(180 ** 2 + 80 ** 2))).toBe(197);
    expect(t1(angleO(tanO, 80 / 180))).toBe(24);
    expect(90 - 24).toBe(66);
    expect(t1(180 / cosO(24))).toBe(197); // also from the rounded 24°
    expect(S.predict.map((c) => c.right)).toEqual([
      t1(angleO(cosO, 230 / 250)),
      t1(200 * tanO(35)),
      t1(60 / sinO(14)),
      t1(angleO(cosO, 90 / 220)),
    ]);
    expect(t1(angleO(sinO, 95 / 270))).toBe(S.reverse.right);
    expect(t10(angleO(sinO, 95 / 270))).toBe(20.6);
    expect(t1(190 * sinO(54))).toBe(S.trap.BC);
    expect(t1(190 * cosO(54))).toBe(S.trap.AB);
    expect(t1(rootO(190 ** 2 - 154 ** 2))).toBe(S.trap.malo);
    expect(t1(300 / cosO(18))).toBe(315);
    expect(holesOf(S.copy)).toEqual(['sin', '105', 'cos', '260', '68']);
    expect(t1(280 * sinO(22))).toBe(105);
    expect(t1(280 * cosO(22))).toBe(260);
    expect(t1(rootO(280 ** 2 - 105 ** 2))).toBe(260);
    expect(t1(100 / sinO(30))).toBe(200); // the bench's challenge
    for (const x of [
      300 * sinO(18),
      300 * cosO(18),
      rootO(180 ** 2 + 80 ** 2),
      200 * tanO(35),
      60 / sinO(14),
      280 * sinO(22),
      280 * cosO(22),
      190 * sinO(54),
      190 * cosO(54),
      rootO(190 ** 2 - 154 ** 2),
    ])
      expect(clean(x, 1), `${x}`).toBe(true);
    for (const x of [angleO(tanO, 80 / 180), angleO(cosO, 230 / 250), angleO(cosO, 90 / 220), angleO(sinO, 95 / 270)])
      expect(clean(x, 1), `${x}`).toBe(true);
  });
  it('the truss: 130, 202 (HB 155, AH 225); the clock 6,4, 7,8, 1,4; the copy 6,8, 8,9, 2,1; the predictions; 242; the trap 40°; Malo 339', () => {
    const S = place('ferme').set;
    const sh = 260 * sinO(30);
    expect(t1(sh)).toBe(S.g1.SH);
    expect(t1(sh / sinO(40))).toBe(S.g1.SB);
    expect(t1(sh / tanO(40))).toBe(155);
    expect(t1(260 * cosO(30))).toBe(225);
    expect(t10(12 * tanO(28))).toBe(S.clock.FM);
    expect(t10(12 * tanO(33))).toBe(S.clock.FN);
    expect(t10(12 * tanO(33) - 12 * tanO(28))).toBe(S.clock.MN);
    expect(t10(S.clock.FN - S.clock.FM)).toBe(S.clock.MN);
    // the façade at 50 px a metre: N 390 px above F
    expect(t1(12 * tanO(33) * 50)).toBe(390);
    const [p0, p1, p2] = S.predict;
    expect(t1(180 * tanO(35))).toBe(p0.SH);
    expect(t1((180 * tanO(35)) / sinO(55))).toBe(p0.right);
    expect(t1(126 / sinO(55))).toBe(p0.right);
    expect(t1(240 * sinO(25))).toBe(p1.SH);
    expect(t1((240 * sinO(25)) / tanO(45))).toBe(p1.right);
    expect(t1(140 * tanO(42))).toBe(p2.SH);
    expect(t1(angleO(sinO, (140 * tanO(42)) / 200))).toBe(p2.right);
    expect(t1(angleO(sinO, 126 / 200))).toBe(p2.right);
    expect(clean(140 * tanO(42), 1) && clean(angleO(sinO, 126 / 200), 1)).toBe(true);
    expect(t1(110 / sinO(27))).toBe(S.reverse.right);
    expect(t1(angleO(cosO, 160 / 210))).toBe(S.trap.right);
    expect(t1(rootO(210 ** 2 - 160 ** 2))).toBe(S.trap.SH);
    expect(t1(250 * sinO(33))).toBe(S.trap.SH);
    expect(t1(260 / cosO(40))).toBe(S.malo.wrong);
    expect(t1((260 / cosO(40)) * sinO(40))).toBe(218);
    expect(holesOf(S.copy)).toEqual(['tan', '6,8', '8,9', 'FN − FM', '2,1']);
    expect(t10(16 * tanO(23))).toBe(6.8);
    expect(t10(16 * tanO(29))).toBe(8.9);
    expect(t10(16 * tanO(29) - 16 * tanO(23))).toBe(2.1);
    expect(t10(8.9 - 6.8)).toBe(2.1); // also from the rounded heights
    for (const x of [16 * tanO(23), 16 * tanO(29), 16 * tanO(29) - 16 * tanO(23)])
      expect(clean(x, 0.1), `${x}`).toBe(true);
    // every truss of the place fits the 880 px of the shop (x 40–920) at 2 px a cm, and its montant 360 px
    const width = (AH, HB) => (AH + HB) * 2;
    expect(width(260 * cosO(30), sh / tanO(40))).toBeLessThanOrEqual(860);
    expect(width(180, 126 / tanO(55))).toBeLessThanOrEqual(860);
    expect(width(240 * cosO(25), 101)).toBeLessThanOrEqual(860);
    expect(width(140, rootO(200 ** 2 - 126 ** 2))).toBeLessThanOrEqual(860);
    expect(width(250 * cosO(33), 160)).toBeLessThanOrEqual(860);
    expect(width(110 / tanO(27), 110)).toBeLessThanOrEqual(860);
  });
  it('the tests’ questions and the sort are right', () => {
    expect(3 ** 2 + 8 ** 2).toBe(73);
    expect(rootO(144)).toBeCloseTo(12, 9);
    expect(t1(angleO(cosO, 0.5))).toBe(60);
    expect(90 - 37).toBe(53);
    expect(10 * sinO(30)).toBeCloseTo(5, 9);
    expect(t10(10 * cosO(30))).toBe(8.7);
    expect(t10(10 * tanO(30))).toBe(5.8);
    expect(rootO(64 + 36)).toBeCloseTo(10, 9);
    expect(t10(rootO(64 - 36))).toBe(5.3);
    // the sort: 3,7 (Pythagoras), 3,9, 18°, 2,0 (Pythagoras)
    expect(t10(rootO(1.2 ** 2 + 3.5 ** 2))).toBe(3.7);
    expect(t10(4 * cosO(15))).toBe(3.9);
    expect(t1(angleO(tanO, 1 / 3))).toBe(18);
    expect(t10(rootO(2.9 ** 2 - 2.1 ** 2))).toBe(2);
    expect(STORY.rush.sort.map((n) => right(n.choices)[0])).toEqual([
      'Pythagore',
      'cosinus, sinus ou tangente',
      'cosinus, sinus ou tangente',
      'Pythagore',
    ]);
  });
  it('every question has ONE right answer and wrong ones, each with its reason', () => {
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
  it('no line of a copy prints the answer of another hole (2026-12-11)', () => {
    const copies = [...STORY.places.map((p) => p.set.copy), STORY.hook.problem];
    expect(copies).toHaveLength(4);
    for (const c of copies) {
      const lines = c.lines.map(parseCopyLine);
      lines.forEach((parts) => {
        for (const h of parts.filter((p) => p.kind === 'num')) {
          const n = h.value;
          lines.forEach((other, j) => {
            const text = other
              .filter((p) => p.kind === 'text')
              .map((p) => p.text.replace(/\{,\}/g, ','))
              .join(' ');
            expect(
              new RegExp(`(^|[^\\d,])${n.replace(',', ',')}(?![\\d,])`).test(text),
              `${n} printed in line ${j + 1}`,
            ).toBe(false);
          });
        }
      });
      expect(c.lines.join(' ')).not.toMatch(/undefined/);
    }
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
    for (const s of stories) expect(s.file).toMatch(/trigonometrie\//);
  });
  // the design's rule D12: a pair of numbers that make one situation of the world (both ≥ 10, or a length and its
  // angle); under 10 the small lengths in metres and the usual angles are every lesson's
  it('no pair of the world stands on one line of another story of the chapter or of the bank', () => {
    const pairs = [
      [300, 18],
      [93, 285],
      [180, 80],
      [197, 24],
      [250, 230],
      [200, 35],
      [60, 14],
      [220, 90],
      [270, 95],
      [190, 54],
      [154, 112],
      [280, 22],
      [105, 260],
      [260, 30],
      [130, 202],
      [180, 35],
      [126, 154],
      [240, 25],
      [140, 42],
      [110, 27],
      [210, 160],
      [250, 33],
      [12, 28],
      [12, 33],
      [16, 23],
      [16, 29],
      [DEC.g1.AC, DEC.g1.A],
      [FER.g1.AS, FER.g1.A],
      [GAB.pignon.right, 4],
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
});

describe('the voice', () => {
  const lines = Object.entries(STORY.voice.lines);
  it('every fixed sentence is voiced, read aloud without a formula sign', () => {
    expect(lines.length).toBeGreaterThan(60);
    for (const [id, l] of lines) {
      expect(l.say, id).toBeTruthy();
      expect(l.say, id).not.toMatch(/[$\\{}=<>+×÷−€&_;²^[\]]|TODO|undefined|\d-\d|\bM\. /);
      expect(l.screen, id).toBeTruthy();
    }
  });
  it('a formula is read the way it is said', () => {
    expect(spoken('$SH = 3 \\times \\sin 25^\\circ$')).toBe('S H est égal à 3 fois sinus de 25 degrés');
    expect(spoken('$AC^2 = AB^2 + BC^2$')).toBe('A C au carré est égal à A B au carré plus B C au carré');
    expect(spoken('$\\tan \\widehat{A} = \\dfrac{BC}{AB}$')).toBe('tangente de l’angle A est égal à B C sur A B');
    expect(spoken('$\\widehat{ACB} = 68^\\circ$')).toBe('l’angle A C B est égal à 68 degrés');
    expect(spoken('chez M. Garnier, le chevron $[AC]$')).toBe('chez Monsieur Garnier, le chevron A C');
    // the units, read once (a unit replaced must not be read again: « 4 mètresètres »)
    expect(spoken('2,8 m, 1,4 m, 300 cm, 18° et au dixième de m')).toBe(
      '2,8 mètres, 1,4 mètre, 300 centimètres, 18 degrés et au dixième de mètre',
    );
    for (const l of Object.values(STORY.voice.lines)) expect(l.say).not.toMatch(/ètres?ètre|degrésdegré/);
  });
});
