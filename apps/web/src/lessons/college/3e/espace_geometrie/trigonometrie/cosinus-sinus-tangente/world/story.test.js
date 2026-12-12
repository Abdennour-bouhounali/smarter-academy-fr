// The story of « Le club d’agility »: playable by kit2d, its numbers re-computed by an oracle of its own, its windows
// in order, its numbers apart from the chapter's other stories and from the bank, its voice clean.
import { describe, expect, it } from 'vitest';
import { collisions, readBank, storiesOf } from '../../../../../../common/gameworld/kit/authoring/test/bank';
import { holesOf } from '../../../../../../common/gameworld/kit2d/copy';
import { storyErrors } from '../../../../../../common/gameworld/kit2d/world2d';
import { rightOf } from '../../../../../../common/gameworld/agilityClub/places/passerelle';
import { ATELIER_SET, HOOK, PAL_SET, PASS_SET, SORT, STAIR_SET, STORY } from './story';
import { spoken } from './voice';

const ID = 'cosinus-sinus-tangente';
const place = (id) => STORY.places.find((p) => p.id === id);
const right = (list) => list.filter((c) => c.right).map((c) => c.text);
// an oracle of its own: the lines of an angle by their series (never Math.sin), in degrees
const rad = (d) => (d * Math.PI) / 180;
const sin = (d) => {
  const x = rad(d);
  let t = x;
  let s = x;
  for (let n = 1; n < 12; n += 1) {
    t *= -(x * x) / (2 * n * (2 * n + 1));
    s += t;
  }
  return s;
};
const cos = (d) => sin(90 - d);
const tan = (d) => sin(d) / cos(d);
const tenth = (x) => Math.round(x * 10) / 10;
const hyp = (a, b) => Math.sqrt(a * a + b * b);
/** A length from an angle, a known side (role, cm) and the wanted role, by the oracle's lines. */
const lengthOf = (angle, [role, len], wanted) => {
  const h = role === 'hyp' ? len : role === 'opp' ? len / sin(angle) : len / cos(angle);
  return { hyp: h, adj: h * cos(angle), opp: h * sin(angle) }[wanted];
};
/** The roles at the foot A of the stairs ABC right-angled at B, or at the top C. */
const rolesAt = (at) => (at === 'A' ? { AC: 'hyp', AB: 'adj', BC: 'opp' } : { AC: 'hyp', BC: 'adj', AB: 'opp' });
const quotient = (a, b) => ({ 'adj,hyp': 'cos', 'hyp,opp': 'sin', 'adj,opp': 'tan' })[[a, b].sort().join(',')] ?? null;

describe('the story', () => {
  it('holds everything a kit2d world needs', () => {
    expect(storyErrors(STORY)).toEqual([]);
  });
  it('four places, four windows in the order of the pack’s coach', () => {
    expect(STORY.places.map((p) => p.id)).toEqual(['atelier', 'palissade', 'escalier', 'passerelle']);
    expect(STORY.places.map((p) => p.module)).toEqual([1, 2, 3, 4]);
    expect(Object.keys(STORY.windows)).toEqual(['cotes', 'rapports', 'choisir', 'longueur']);
    expect(STORY.places.map((p) => p.key)).toEqual(['cotes', 'rapports', 'choisir', 'longueur']);
    for (const p of STORY.places) expect(p.name.length, p.name).toBeLessThanOrEqual(16);
  });
  it('the opening question: 45 ÷ sin 20° ≈ 132 cm; the wrong answers are the cosine and the tangent', () => {
    expect(Math.round(HOOK.high / sin(HOOK.angle))).toBe(132);
    expect(Math.round(HOOK.high / cos(HOOK.angle))).toBe(48);
    expect(Math.round(HOOK.high / tan(HOOK.angle))).toBe(124);
    expect(STORY.hook.answers.map((a) => a[0]).sort()).toEqual(['124', '132', '48']);
    expect(STORY.hook.right).toBe('132');
    expect(holesOf(STORY.hook.problem)).toEqual(['AC', 'BC', 'sinus', 'BC', 'AC', '÷', 'sin', '132']);
  });
  it('the workshop: the wedges are right triangles; the copy by Pythagoras', () => {
    const S = place('atelier').set;
    expect(hyp(S.wedge.ground, S.wedge.upright)).toBe(100);
    expect(hyp(S.long.ground, S.long.upright)).toBe(130);
    expect(hyp(S.table.a, S.table.b)).toBe(100);
    expect((S.table.a * S.table.b) / 100).toBe(48);
    expect(ATELIER_SET.copy.KL ** 2 + ATELIER_SET.copy.LM ** 2).toBe(10816);
    expect(hyp(ATELIER_SET.copy.KL, ATELIER_SET.copy.LM)).toBe(104);
    expect(holesOf(S.copy)).toEqual(['KM', '10816', '104', 'KL', 'LM', 'LM', 'KL']);
    expect(S.predict).toHaveLength(5);
    expect(right(S.dire1)).toHaveLength(1);
  });
  it('the palissade: the props, the predictions, the reverse, the trap, the copy', () => {
    const S = place('palissade').set;
    const k = PAL_SET.height / PAL_SET.ground;
    const b = hyp(PAL_SET.ground, PAL_SET.height);
    expect(b).toBe(250);
    const rows = S.props.map((g) => ({ g, h: g * k, b: hyp(g, g * k) }));
    expect(rows.map((r) => [r.h, r.b])).toEqual([
      [30, 50],
      [90, 150],
      [120, 200],
    ]);
    for (const r of rows)
      expect([r.h / r.b, r.g / r.b, r.h / r.g].map((q) => Math.round(q * 1000) / 1000)).toEqual([0.6, 0.8, 0.75]);
    // the predictions: a board read along the board, a ground along the ground
    const [p0, p1, p2, p3] = S.predict;
    expect([p0.b * 0.6, p0.b * 0.8]).toEqual([p0.right, p0.g]);
    expect([p1.b * 0.6, p1.b * 0.8]).toEqual([p1.right, p1.g]);
    expect(p2.g * 0.75).toBe(p2.right);
    expect([p3.b * 0.8, p3.b * 0.6]).toEqual([p3.right, p3.h]);
    expect(S.reverse.h / 0.75).toBe(S.reverse.g);
    // the trap: the top raised to 300 cm, the ground kept
    const b2 = hyp(PAL_SET.ground, S.trap.height);
    expect(tenth(b2)).toBe(360.6);
    expect(Math.round((S.trap.height / b2) * 100) / 100).toBe(0.83);
    expect(S.trap.prop * (S.trap.height / PAL_SET.ground)).toBe(60);
    expect(tenth(hyp(S.trap.prop, 60))).toBe(72.1);
    // Noé's sine upside down
    expect(S.noe[0] / S.noe[1]).toBeGreaterThan(1);
    // the copy
    expect(hyp(PAL_SET.copy.PQ, PAL_SET.copy.QR)).toBe(PAL_SET.copy.PR);
    expect(holesOf(S.copy)).toEqual(['PQ', 'PR', '0,96', 'QR', 'PR', '0,28', 'QR', 'PQ', '0,29']);
    expect(PAL_SET.copy.PQ / PAL_SET.copy.PR).toBe(0.96);
    expect(PAL_SET.copy.QR / PAL_SET.copy.PR).toBe(0.28);
    expect(Math.round((PAL_SET.copy.QR / PAL_SET.copy.PQ) * 100) / 100).toBe(0.29);
  });
  it('the stairs: each case’s side too many, its quotient; the top angle; the copy', () => {
    const S = place('escalier').set;
    const q = (c) => {
      const R = rolesAt(c.at);
      return quotient(R[c.known[0]], R[c.wanted]);
    };
    expect(S.cases.map(q)).toEqual(['sin', 'tan', 'sin', 'cos']);
    expect(q(S.top)).toBe('sin');
    expect(90 - S.top.foot).toBe(58);
    expect(S.predict.map(q)).toEqual(['cos', 'cos', 'tan']);
    expect(q(S.noe)).toBe('sin');
    // the lengths the stairs are drawn with (the design's numbers)
    expect(tenth(300 * sin(30))).toBe(150);
    expect(tenth(240 * tan(32))).toBe(150);
    expect(tenth(90 / sin(28))).toBe(191.7);
    expect(tenth(260 * cos(35))).toBe(213);
    expect(tenth(240 / sin(58))).toBe(283);
    expect(tenth(STAIR_SET.copy.rail * cos(STAIR_SET.copy.angle))).toBe(252.2);
    expect(holesOf(S.copy)).toEqual(['l’hypoténuse', 'adjacent', 'cosinus', '320']);
  });
  it('the passerelle: every cut, every wrong cut the place names, the copy', () => {
    const S = place('passerelle').set;
    const T = PASS_SET.tasks;
    const cut = (t) => tenth(lengthOf(t.angle, t.known, t.wanted));
    expect([T.hurdle, T.left, T.right, T.table, T.reverse, T.noe].map(cut)).toEqual([
      54.7, 184.3, 141.4, 191.3, 68.4, 129.4,
    ]);
    expect(S.predict.map(cut)).toEqual([217.7, 173.9, 76.1, 46.1]);
    // the place's own reader agrees with the oracle
    for (const t of [...Object.values(T), ...S.predict]) expect(rightOf(t)).toBe(cut(t));
    // the wrong operations named by the place
    expect(tenth(60 * sin(19))).toBe(19.5);
    expect(tenth(60 / cos(19))).toBe(63.5);
    expect(tenth(60 * tan(23))).toBe(25.5);
    expect(tenth(200 / cos(17))).toBe(209.1);
    expect(tenth(120 * cos(22))).toBe(S.noe.wrong);
    // Noé's early rounding: sin 19° ≈ 0,3 and 60 ÷ 0,3 = 200, 15,7 cm too long
    expect(Math.round(sin(19) * 10) / 10).toBe(0.3);
    expect(Math.round(60 / 0.3)).toBe(S.noe.rounded);
    expect(tenth(S.noe.rounded - 60 / sin(19))).toBe(15.7);
    // the rounding down of the left ramp leaves 0,9 mm
    expect(Math.floor((60 / sin(19)) * 10) / 10).toBe(184.2);
    expect(Math.round((60 / sin(19) - 184.2) * 100)).toBe(9);
    // every cut fits the saw's stock (230 cm)
    for (const t of [...Object.values(T), ...S.predict]) expect(cut(t)).toBeLessThanOrEqual(230);
    expect(tenth(PASS_SET.copy.ground * tan(PASS_SET.copy.angle))).toBe(57.9);
    expect(holesOf(S.copy)).toEqual(['tangente', '130', '×', 'tan', '57,9']);
  });
  it('the last round: the sort’s slips, multiply or divide', () => {
    const [a, b, c, d] = SORT;
    expect(tenth(a.len * sin(a.angle))).toBe(58.1);
    expect(tenth(b.len / sin(b.angle))).toBe(212.5);
    expect(tenth(c.len * tan(c.angle))).toBe(26.4);
    expect(tenth(d.len / cos(d.angle))).toBe(126.2);
    expect(STORY.rush.sort.map((s) => right(s.choices)[0])).toEqual(
      SORT.map((s) => (s.op === '×' ? 'multiplie' : 'divise')),
    );
    expect(8 * 0.5).toBe(4);
    expect(3 / 0.5).toBe(6);
  });
  it('no line of a copy prints the answer of another hole', () => {
    const copies = [STORY.hook.problem, ...STORY.places.map((p) => p.set.copy)];
    for (const copy of copies) {
      const shown = [copy.ask, ...copy.lines.map((l) => l.replace(/\[\[[^\]]+\]\]/g, ' '))].join(' ');
      for (const h of holesOf(copy).filter((x) => /^\d/.test(x)))
        expect(shown, `${h} in « ${copy.ask.slice(0, 40)} »`).not.toMatch(
          new RegExp(`(?<![\\d,{])${h.replace(',', '(?:,|\\{,\\})')}(?![\\d,}])`),
        );
    }
  });
  it('every choice list has exactly one right answer', () => {
    for (const p of STORY.places)
      for (const [k, v] of Object.entries(p.set))
        if (Array.isArray(v) && v[0]?.text !== undefined) expect(right(v), `${p.id}.${k}`).toHaveLength(1);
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
    expect(storiesOf({ unitOf: ID }).some((s) => s.file.includes(`/${ID}/world/`))).toBe(true);
  });
  it('no (length ; angle) pair of the world stands on one line of another story or of the bank', () => {
    const T = PASS_SET.tasks;
    const pairs = [
      [HOOK.high, HOOK.angle],
      ...[...Object.values(T), ...PASS_SET.predict].map((t) => [t.known[1], t.angle]),
      ...[...STAIR_SET.cases, STAIR_SET.top, ...STAIR_SET.predict, STAIR_SET.noe].map((c) => [c.known[1], c.foot]),
      [STAIR_SET.reverse.run, STAIR_SET.reverse.foot],
      [STAIR_SET.copy.rail, STAIR_SET.copy.angle],
      [PASS_SET.copy.ground, PASS_SET.copy.angle],
      ...SORT.map((s) => [s.len, s.angle]),
    ].filter((p) => p.every((n) => n >= 10));
    expect(pairs.length).toBeGreaterThanOrEqual(20);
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
    expect(lines.length).toBeGreaterThan(150);
    for (const [id, l] of lines) {
      expect(l.say, id).toBeTruthy();
      expect(l.say, id).not.toMatch(/[$\\{}=<>+×÷−€&_;²^°]|TODO|undefined|\d-\d|\bMme\b/);
      expect(l.screen, id).toBeTruthy();
    }
  });
  it('a formula is read the way it is said', () => {
    expect(spoken('$\\sin 20^\\circ = \\dfrac{BC}{AC}$')).toBe('sinus de 20 degrés est égal à B C sur A C');
    expect(spoken('$AC = 45 \\div \\sin 20^\\circ \\approx 131{,}6$')).toBe(
      'A C est égal à 45 divisé par sinus de 20 degrés environ 131,6',
    );
    expect(spoken('$\\cos \\widehat{BAC} = \\dfrac{AB}{AC}$')).toBe('cosinus de l’angle B A C est égal à A B sur A C');
    expect(spoken('chez Mme Roche')).toBe('chez Madame Roche');
    // the units, read once (a unit replaced must not be read again: « 4 mètresètres »)
    expect(spoken('1,3 m, 2 m, 45 cm et 20°')).toBe('1,3 mètre, 2 mètres, 45 centimètres et 20 degrés');
    for (const l of Object.values(STORY.voice.lines)) expect(l.say).not.toMatch(/ètres?ètre|mètres\p{L}/u);
  });
  it('a question’s options are never read', () => {
    expect(STORY.voice.lines.hook.say).not.toMatch(/132|124|48/);
  });
});
