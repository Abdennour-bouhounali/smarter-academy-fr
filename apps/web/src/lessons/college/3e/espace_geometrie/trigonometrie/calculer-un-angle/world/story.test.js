// The story of « La base nautique »: playable by kit2d, its numbers re-computed by an oracle of its own, its windows in
// order, its numbers apart from the chapter's other stories and from the bank, its voice clean.
import { describe, expect, it } from 'vitest';
import { collisions, readBank, storiesOf } from '../../../../../../common/gameworld/kit/authoring/test/bank';
import { holesOf } from '../../../../../../common/gameworld/kit2d/copy';
import { storyErrors } from '../../../../../../common/gameworld/kit2d/world2d';
import { CAP_SET, HOOK, KITE_SET, PORT_SET, STORY } from './story';
import { spoken } from './voice';

const ID = 'calculer-un-angle';
const place = (id) => STORY.places.find((p) => p.id === id);
const right = (list) => list.filter((c) => c.right).map((c) => c.text);
const R = Math.PI / 180;
// an oracle of its own: an angle found by BISECTION on the direct function (no arc function), to 1e-12 of a degree
const arc = (f, q) => {
  const fn = { sin: (a) => Math.sin(a * R), cos: (a) => -Math.cos(a * R), tan: (a) => Math.tan(a * R) }[f];
  const want = f === 'cos' ? -q : q;
  let [lo, hi] = [0, 90 - 1e-9];
  for (let i = 0; i < 200; i += 1) {
    const mid = (lo + hi) / 2;
    if (fn(mid) < want) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
};
/** The calculator's display: six decimals CUT. */
const shown = (v) => (Math.floor(v * 1e6 + 1e-7) / 1e6).toFixed(6).replace('.', ',');
const near = (a, b, e = 1e-6) => Math.abs(a - b) < e;
const doubtful = (v, k = 1) => Math.abs(v * k - Math.floor(v * k) - 0.5) <= 0.04;
/** The miss in metres of a heading c towards a buoy (e, n) km. */
const miss = ([e, n], c) => Math.hypot(e, n) * 1000 * Math.abs(Math.sin((c - arc('tan', e / n)) * R));

describe('the story', () => {
  it('holds everything a kit2d world needs', () => {
    expect(storyErrors(STORY)).toEqual([]);
  });
  it('three places, three windows in the order of the pack’s coach', () => {
    expect(STORY.places.map((p) => p.id)).toEqual(['cerfvolant', 'passerelle', 'cap']);
    expect(STORY.places.map((p) => p.module)).toEqual([1, 2, 3]);
    expect(Object.keys(STORY.windows)).toEqual(['mesure', 'ligne', 'arrondir']);
    expect(STORY.places.map((p) => p.key)).toEqual(['mesure', 'ligne', 'arrondir']);
    for (const w of Object.values(STORY.windows)) expect(['kite', 'gangway', 'compass']).toContain(w.lab.kind);
  });
  it('the opening question: sin = 2,5 / 6 → 24,6° → 25°, under the 30° rule', () => {
    const a = arc('sin', HOOK.qh / HOOK.qp);
    expect(a).toBeCloseTo(24.624318, 5);
    expect(Math.round(a * 10) / 10).toBe(24.6);
    expect(Math.round(a)).toBe(25);
    expect(a).toBeLessThan(HOOK.limit);
    expect(STORY.hook.right).toBe('25');
    // the wrong answers come from the families they name: the angle taken proportional, the roles of the other angle
    expect((HOOK.qh / HOOK.qp) * 90).toBe(37.5);
    expect(Math.round(arc('cos', HOOK.qh / HOOK.qp))).toBe(65);
    expect(STORY.hook.answers.map(([id]) => id).sort()).toEqual(['25', '38', '65']);
    expect(holesOf(STORY.hook.problem)).toEqual(['opposé', 'le sinus', '24,6', '25', 'inférieur', 'réglementaire']);
    expect(doubtful(a)).toBe(false);
    expect(doubtful(a, 10)).toBe(false);
  });
  it('the kite: the same 30° for 20 / 10 and 30 / 15; 45° and 60° not proportional; the arc keys; the predictions', () => {
    const S = place('cerfvolant').set;
    const T = STORY.talk.cerfvolant;
    for (const k of KITE_SET.same) {
      expect(k.h / k.L).toBe(0.5);
      expect(arc('sin', k.h / k.L)).toBeCloseTo(k.a, 9);
      expect(k.start).not.toBe(k.a);
    }
    const { L, h } = KITE_SET.tries;
    expect(Math.round(L * Math.sin(45 * R) * 10) / 10).toBe(17);
    expect(Math.round(L * Math.sin(60 * R) * 10) / 10).toBe(20.8);
    expect(L * Math.sin(45 * R)).toBeLessThan(h);
    expect(L * Math.sin(60 * R)).toBeGreaterThan(h);
    // the three kites: sin, cos, tan — the display of each written in its sentence
    const [k1, k2, k3] = S.kites;
    const angles = [arc('sin', k1.h / k1.L), arc('cos', k2.d / k2.L), arc('tan', k3.h / k3.d)];
    expect(angles.map(shown)).toEqual(['20,487315', '32,859880', '29,357753']);
    T.okKite.forEach((t, i) => expect(t).toContain(shown(angles[i]).replace(',', '{,}')));
    expect(shown(Math.sin(0.35 * R))).toBe('0,006108');
    expect(Math.round(k1.L * Math.sin(arc('cos', 0.35) * R) * 10) / 10).toBe(18.7);
    // the predictions: a whole degree, never doubtful
    const pred = S.predict.map((c) =>
      c.L !== null && c.h !== null
        ? arc('sin', c.h / c.L)
        : c.L !== null
          ? arc('cos', c.d / c.L)
          : arc('tan', c.h / c.d),
    );
    expect(pred.map(Math.round)).toEqual([41, 54, 24, 21]);
    for (const v of pred) expect(doubtful(v)).toBe(false);
    // two sines: 0,35 and 0,7 — the angle does not double
    const [a1, a2] = KITE_SET.double.sines.map((s) => arc('sin', s));
    expect([a1, a2].map((v) => Math.round(v * 100) / 100)).toEqual([20.49, 44.43]);
    expect(Math.round(2 * a1)).toBe(41);
    expect(Math.round(Math.sin(41 * R) * 1000) / 1000).toBe(0.656);
    expect(right(S.doubleList)[0]).toContain('pas au double');
    // Tom's calculator in radians: arcsin 0,35 = 0,357571 rad; his reversed quotient is above 1
    expect(shown(Math.asin(0.35))).toBe('0,357571');
    expect(KITE_SET.radian.L / KITE_SET.radian.h).toBeGreaterThan(1);
    // the copy: 12 / 32 = 0,375 → 22°
    expect(KITE_SET.copy.h / KITE_SET.copy.L).toBe(0.375);
    expect(Math.round(arc('sin', 0.375))).toBe(22);
    expect(holesOf(S.copy)).toEqual(['opposée', 'le sinus', '0,375', '$\\sin^{-1}$', '22']);
  });
  it('the gangway: the angle asked decides the line; every ghost of the right fraction lands', () => {
    const S = place('passerelle').set;
    const T = STORY.talk.passerelle;
    const atP = (c) => arc('tan', c.qh / c.hp);
    for (const c of PORT_SET.cases) expect(near(c.qh * c.qh + c.hp * c.hp, c.qp * c.qp, 1e-6)).toBe(true);
    const P = PORT_SET.cases.map(atP);
    expect(P.map((v) => Math.round(v * 100) / 100)).toEqual([17.46, 25.84, 18.43]);
    expect(P.map((v) => 90 - v).map((v) => Math.round(v * 100) / 100)).toEqual([72.54, 64.16, 71.57]);
    T.okDeck.forEach((t, i) => expect(t).toContain(`${String(Math.round(P[i] * 10) / 10).replace('.', '{,}')}^\\circ`));
    T.okWall.forEach((t, i) =>
      expect(t).toContain(`${String(Math.round((90 - P[i]) * 10) / 10).replace('.', '{,}')}^\\circ`),
    );
    // the morning's sine replayed at Q: the gangway would hang 6,7 m under the quay
    const [m] = PORT_SET.cases;
    expect(Math.round(m.qp * Math.cos(arc('sin', m.qh / m.qp) * R) * 10) / 10).toBe(6.7);
    expect(T.roleMiss).toContain('6,7 m');
    // the predictions: the line and the angle at its corner, the other angle by 90
    const at = (c) => (c.corner === 'P' ? atP(c) : 90 - atP(c));
    const pr = PORT_SET.predict.map(at);
    expect(pr.map(Math.round)).toEqual([32, 22, 68, 76]);
    expect(pr.map((v) => Math.round(90 - v))).toEqual([58, 68, 22, 14]);
    for (const v of pr) expect(doubtful(v)).toBe(false);
    PORT_SET.predict.forEach((c, i) => {
      const r = right(S.lineLists[i])[0];
      expect(r.toLowerCase(), c.id).toContain({ cos: 'cosinus', sin: 'sinus', tan: 'tangente' }[c.line]);
      // the line is the one the two known sides give at that corner
      const roles = c.corner === 'P' ? { QH: 'opp', HP: 'adj', QP: 'hyp' } : { QH: 'adj', HP: 'opp', QP: 'hyp' };
      const pair = c.known
        .map((s) => roles[s])
        .sort()
        .join('+');
      expect({ 'adj+hyp': 'cos', 'hyp+opp': 'sin', 'adj+opp': 'tan' }[pair], c.id).toBe(c.line);
    });
    // the reverse, the three lengths, the copy
    expect(Math.round((90 - PORT_SET.reverse.a) * 10) / 10).toBe(63.6);
    const E = PORT_SET.three;
    expect(near(E.qh ** 2 + E.hp ** 2, E.qp ** 2, 1e-12)).toBe(true);
    const e3 = [arc('sin', E.qh / E.qp), arc('cos', E.hp / E.qp), arc('tan', E.qh / E.hp)];
    for (const v of e3) expect(v).toBeCloseTo(e3[0], 9);
    expect(Math.round(e3[0] * 10) / 10).toBe(12.7);
    const F = arc('cos', PORT_SET.copy.hp / PORT_SET.copy.qp);
    expect([Math.round(F), Math.round(90 - F)]).toEqual([28, 62]);
    expect(holesOf(S.copy)).toEqual(['adjacent', 'le cosinus', '28', '62']);
  });
  it('the heading: the yellow buoy to the degree, the far one to the tenth, the dividers, the predictions, Tom', () => {
    const S = place('cap').set;
    const T = STORY.talk.cap;
    const y = arc('tan', 3 / 7);
    expect(shown(y)).toBe('23,198590');
    expect([22, 23, 24].map((c) => Math.round(miss(CAP_SET.yellow.at, c)))).toEqual([159, 26, 107]);
    expect([22, 23, 24].filter((c) => miss(CAP_SET.yellow.at, c) <= 70)).toEqual([23]);
    const f = arc('tan', 5 / 11);
    expect(shown(f)).toBe('24,443954');
    expect(Math.round(f * 10) / 10).toBe(24.4);
    expect(Math.round(miss(CAP_SET.far.at, 24))).toBe(94);
    const [blue, green] = CAP_SET.dividers;
    const b = arc('sin', blue.east / blue.d);
    const g = arc('cos', green.north / green.d);
    expect([b, g].map((v) => Math.round(v * 10) / 10)).toEqual([24.8, 30.3]);
    expect(near(arc('tan', blue.at[0] / blue.at[1]), b)).toBe(true);
    expect(near(arc('tan', green.at[0] / green.at[1]), g)).toBe(true);
    expect(T.divOk[0]).toContain('24,8');
    expect(T.divOk[1]).toContain('30,3');
    const pr = CAP_SET.predict.map(([e, n]) => arc('tan', e / n));
    expect(pr.map(Math.round)).toEqual([49, 16, 58, 29]);
    for (const v of [y, f, b, g, ...pr]) expect(doubtful(v) || doubtful(v, 10)).toBe(false);
    // Tom rounds the tangent first: 3 / 7 ≈ 0,4 → 21,8° → 22, the boat 159 m off
    expect(Math.round(arc('tan', CAP_SET.early.q) * 10) / 10).toBe(21.8);
    expect(T.earlyRun).toContain(`${Math.round(miss(CAP_SET.yellow.at, 22))} m`);
    // Tom cuts 38,976006…: 241 m off; 39 passes at 6 m
    const red = arc('tan', 8.9 / 11);
    expect(shown(red)).toBe('38,976006');
    expect(Math.round(miss(CAP_SET.cut.at, 38))).toBe(241);
    expect(Math.round(miss(CAP_SET.cut.at, 39))).toBe(6);
    expect(T.cutFixed).toContain('6 m');
    // the caps that give 31°: from 30,5 included to 31,5 excluded
    expect([30.49, 30.5, 31.49, 31.5].map(Math.round)).toEqual([30, 31, 31, 32]);
    // the copy: 3,5 / 8 → 23,629377… → 23,6 then 24
    const c = arc('tan', 3.5 / 8);
    expect(shown(c)).toBe('23,629377');
    expect(holesOf(S.copy)).toEqual(['opposé', 'adjacent', 'la tangente', '23,6', '24']);
  });
  it('the windows’ examples, the tests’ questions and the sort are right', () => {
    expect(arc('sin', 0.5)).toBeCloseTo(30, 9);
    expect(shown(Math.sin(0.5 * R))).toBe('0,008726');
    expect(Math.round(arc('tan', 11 / 4))).toBe(70);
    expect(Math.round(arc('tan', 4 / 11))).toBe(20);
    expect(arc('cos', 0.5)).toBeCloseTo(60, 9);
    expect(arc('tan', 1)).toBeCloseTo(45, 9);
    expect(Math.round(47.38)).toBe(47);
    expect(Math.round(7.38 * 10) / 10).toBe(7.4);
    expect(3 / 6).toBe(0.5);
    // the notebooks: an angle sought uses an arc key, a length sought a direct key
    expect(STORY.rush.sort.map((n) => right(n.choices)[0])).toEqual([
      'Une longueur : une touche directe',
      'Un angle : une touche arc',
      'Une longueur : une touche directe',
      'Un angle : une touche arc',
    ]);
    // the window of rounding: 38,976006… → 39 and 39,0
    expect(Math.round(arc('tan', 8.9 / 11) * 10) / 10).toBe(39);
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
      for (const [k, v] of Object.entries(p.set)) {
        const lists = Array.isArray(v?.[0]) ? v : [v];
        for (const list of lists)
          if (Array.isArray(list) && list[0]?.text)
            expect(
              list.filter((c) => c.right),
              `${p.id}.${k}`,
            ).toHaveLength(1);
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
    expect(stories.length).toBeGreaterThan(0);
    for (const s of stories) expect(s.file).toMatch(/trigonometrie\//);
  });
  // the design's rule D12: a pair of numbers both ≥ 10 on one line of another story or of the bank
  it('no pair of the world (both numbers ≥ 10) stands on one line of another story or of the bank', () => {
    const k = KITE_SET;
    const pairs = [
      ...k.same.map((c) => [c.L, c.h]),
      [k.tries.L, k.tries.h],
      ...k.kites.map((c) => [c.L ?? c.h, c.d ?? c.h]),
      ...k.predict.map((c) => [c.L ?? c.h, c.h ?? c.d]),
      [k.copy.L, k.copy.h],
    ].filter((p) => p.every((n) => Math.abs(n) >= 10));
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
  it('every fixed sentence is voiced, read aloud without a formula sign', () => {
    expect(lines.length).toBeGreaterThan(60);
    for (const [id, l] of lines) {
      expect(l.say, id).toBeTruthy();
      expect(l.say, id).not.toMatch(/[$\\{}=<>+×÷−€&_;²^⁻]|TODO|undefined|\d-\d|\bMme\b/);
      expect(l.screen, id).toBeTruthy();
    }
    // the places' fixed lists are voiced one by one
    expect(STORY.voice.lines['cv-okKite-1'].screen).toBe(STORY.talk.cerfvolant.okKite[0]);
    expect(STORY.voice.lines['pa-okWall-3'].screen).toBe(STORY.talk.passerelle.okWall[2]);
  });
  it('a formula is read the way it is said', () => {
    expect(spoken('$\\sin^{-1}(0{,}5) = 30^\\circ$')).toBe('arc sinus de 0,5 est égal à 30 degrés');
    expect(spoken('$\\sin \\widehat{QPH} = \\dfrac{2{,}5}{6}$')).toBe('sinus de l’angle Q P H est égal à 2,5 sur 6');
    expect(spoken('$\\tan^{-1}\\left(\\dfrac{3}{7}\\right) \\approx 23^\\circ$')).toBe(
      'arc tangente de 3 sur 7 environ 23 degrés',
    );
    expect(spoken('Le triangle OHB, la passerelle $[QP]$')).toBe('Le triangle O H B, la passerelle Q P');
    expect(spoken('chez Mme Kerbrat')).toBe('chez Madame Kerbrat');
    // a key named alone has no « de » (the ear heard « arc sinus 2 »), its small name is read « arc sin »
    expect(spoken('La touche $\\sin^{-1}$ remonte, aussi appelée arcsin.')).toBe(
      'La touche arc sinus remonte, aussi appelée arc sin.',
    );
    // the units, read once (never \b after a unit: « 4 mètresètres »)
    expect(spoken('1,5 m, 20 m, 4,2 km, 30 cm, 23°')).toBe(
      '1,5 mètre, 20 mètres, 4,2 kilomètres, 30 centimètres, 23 degrés',
    );
    for (const l of Object.values(STORY.voice.lines)) expect(l.say).not.toMatch(/ètres?ètre/);
  });
});
