// The story of « La course de caisses à savon »: playable by kit2d, its numbers re-computed by an oracle of its own
// (exact fractions for the ratios, a cart built again here for every « it rolls straight / it turns » claim), the words
// « réciproque » and « contraposée » kept for place 3, its numbers apart from the chapter's other stories and from the
// bank, its voice clean.
import { describe, expect, it } from 'vitest';
import { collisions, readBank, storiesOf } from '../../../../../../common/gameworld/kit/authoring/test/bank';
import { holesOf } from '../../../../../../common/gameworld/kit2d/copy';
import { storyErrors } from '../../../../../../common/gameworld/kit2d/world2d';
import { CONTROLE_SET, DEPART_SET, GARAGE_SET, HOOK, K, STORY } from './story';
import { spoken } from './voice';

const ID = 'reciproque-de-thales';
const place = (id) => STORY.places.find((p) => p.id === id);
const right = (list) => list.filter((c) => c.right).map((c) => c.text);

// ── an oracle of its own ──
/** A decimal of the story as an exact fraction of integers [n, d] (tenths and hundredths only). */
const frac = (v) => {
  const d = 1000;
  const n = Math.round(v * d);
  if (Math.abs(n / d - v) > 1e-12) throw new Error(`not a short decimal: ${v}`);
  return [n, d];
};
/** a / b = c / d exactly? — by integers, never by floats. */
const sameRatio = (a, b, c, d) => {
  const [an, ad] = frac(a);
  const [bn, bd] = frac(b);
  const [cn, cd] = frac(c);
  const [dn, dd] = frac(d);
  // (an/ad)/(bn/bd) = (cn/cd)/(dn/dd)  ⇔  an·bd·cd·dn = cn·dd·ad·bn
  return BigInt(an) * BigInt(bd) * BigInt(cd) * BigInt(dn) === BigInt(cn) * BigInt(dd) * BigInt(ad) * BigInt(bn);
};
/** The exact decimal of a / b when it ends within `places` places, else null. */
const quotient = (a, b, places = 4) => {
  for (let k = 0; k <= places; k += 1) {
    const v = Math.round((a / b) * 10 ** k) / 10 ** k;
    if (Math.abs(v * b - a) < 1e-9) return v;
  }
  return null;
};
/**
 * A cart drawn again here (cm; O at the origin, rear axle on y = r, forward −y): the rear wheels B on the red plank, C
 * on the blue one, a front wheel at a signed place along its plank (negative: in front of the bolt). It answers
 * where the two axle lines meet (null: parallel) — by solving M + s(N − M) = B + u(C − B) with Cramer's rule.
 */
function axles({ OB, OC, r, tM, tN, off = 0 }) {
  const B = [Math.sqrt(OB ** 2 - r ** 2), r];
  const C = [-Math.sqrt(OC ** 2 - r ** 2), r];
  const along = (P, L, t) => [(P[0] / L) * t, (P[1] / L) * t];
  const M0 = along(B, OB, tM);
  const M = [M0[0] - (off * B[1]) / OB, M0[1] + (off * B[0]) / OB];
  const N = along(C, OC, tN);
  const a = [N[0] - M[0], N[1] - M[1]];
  const b = [B[0] - C[0], B[1] - C[1]];
  const det = a[0] * b[1] - a[1] * b[0];
  if (Math.abs(det) < 1e-9) return { P: null };
  const w = [B[0] - M[0], B[1] - M[1]];
  const s = (w[0] * b[1] - w[1] * b[0]) / det;
  const P = [M[0] + s * a[0], M[1] + s * a[1]];
  const Q = [(B[0] + C[0]) / 2, (B[1] + C[1]) / 2];
  return { P, R: Math.hypot(Q[0] - P[0], Q[1] - P[1]) / 100, far: Math.hypot(P[0], P[1]) / 100 };
}
/** A cart from its lengths: both front wheels in front of the bolt unless `side` says −1 (on the rear half). */
const cart = ({ OM, OB, ON, OC, r, sideM = 1, sideN = 1, off = 0 }) =>
  axles({ OB, OC, r, tM: -sideM * OM, tN: -sideN * ON, off });
const straight = (c) => cart(c).P === null;
/** The sideways drift (m) after s m of a cart turning with radius R. */
const drift = (R, s) => R * (1 - Math.cos(s / R));
/** An order « X, O, Y » → which sides of O: the same order on both planks? */
const pattern = (o) =>
  o
    .replace(/\s/g, '')
    .split(',')
    .map((l) => (l === 'O' ? 'O' : /[MN]/.test(l) ? 'f' : 'r'))
    .join('');

describe('the story', () => {
  it('holds everything a kit2d world needs', () => {
    expect(storyErrors(STORY)).toEqual([]);
  });
  it('three places, three windows in the order of the keys', () => {
    expect(STORY.places.map((p) => p.id)).toEqual(['garage', 'controle', 'depart']);
    expect(STORY.places.map((p) => p.module)).toEqual([1, 2, 3]);
    expect(Object.keys(STORY.windows)).toEqual([K.ordre, K.rapports, K.preuve]);
    expect(STORY.places.map((p) => p.key)).toEqual([K.ordre, K.rapports, K.preuve]);
    expect(Object.values(STORY.windows).map((w) => w.lab.kind)).toEqual(['chassis', 'piste', 'fiche']);
    for (const p of STORY.places) expect(p.name.length, p.name).toBeLessThanOrEqual(20);
  });
  it('the opening question: La Comète, 55/80 = 66/96 = 0,6875 in the same order — it rolls straight', () => {
    expect(sameRatio(HOOK.OM, HOOK.OB, HOOK.ON, HOOK.OC)).toBe(true);
    expect(quotient(HOOK.OM, HOOK.OB)).toBe(0.6875);
    expect(quotient(HOOK.ON, HOOK.OC)).toBe(0.6875);
    expect(straight(HOOK)).toBe(true);
    expect(STORY.hook.right).toBe('oui');
    expect(STORY.hook.cart).toEqual(HOOK);
    expect(holesOf(STORY.hook.problem)).toEqual([
      '0,6875',
      '0,6875',
      'égaux',
      'la réciproque du théorème de Thalès',
      'sont parallèles',
      'roulera tout droit',
    ]);
  });
  it('the garage: La Boulonnée, the seat, Ilan’s wheel, the four club carts, the patte, Tiago’s Mini', () => {
    const G = GARAGE_SET;
    // La Boulonnée: 55/88 = 60/96 = 0,625, both front wheels in front of the bolt — straight
    expect(sameRatio(G.team.OM, G.team.OB, G.team.ON, G.team.OC)).toBe(true);
    expect(quotient(G.team.OM, G.team.OB)).toBe(0.625);
    expect(straight(G.team)).toBe(true);
    // the wrong holes on the blue plank: in front of the bolt the cart turns
    for (const ON of G.wrongHoles) expect(straight({ ...G.team, ON })).toBe(false);
    // Ilan's wheel: the right length (60) on the wrong side — the cart spins, its axles meet 0,37 m from the rear axle
    const ilan = axles({ OB: G.team.OB, OC: G.team.OC, r: G.team.r, tM: -G.team.OM, tN: G.team.ON });
    expect(ilan.P).not.toBe(null);
    expect(Math.round(ilan.R * 100) / 100).toBe(0.37);
    // the seat bar: 38,5 behind the bolt on the red plank, 42 on the blue — parallel to the rear axle
    expect(sameRatio(G.seat.red, G.team.OB, G.seat.blue, G.team.OC)).toBe(true);
    expect(axles({ OB: G.team.OB, OC: G.team.OC, r: G.team.r, tM: G.seat.red, tN: G.seat.blue }).P).toBe(null);
    // the four predictions: all have equal ratios; the order decides
    for (const c of G.predict) expect(sameRatio(c.OM, c.OB, c.ON, c.OC), c.id).toBe(true);
    expect(G.predict.map((c) => quotient(c.OM, c.OB))).toEqual([0.74, 0.425, 0.475, 0.85]);
    const rolls = G.predict.map((c) => {
      const side = (o) => (pattern(o)[1] === 'O' ? 1 : -1);
      return straight({ ...c, sideM: side(c.red), sideN: side(c.blue) });
    });
    expect(rolls).toEqual([true, false, true, false]);
    expect(G.predict.map((c) => pattern(c.red) === pattern(c.blue))).toEqual(rolls);
    // the reverse: the second cart, its orders read on the planks
    expect(G.reverse.red).toBe('O, M, B');
    expect(G.reverse.blue).toBe('N, O, C');
    expect(straight(G.reverse)).toBe(false);
    // the patte: right lengths, M off its plank by 8 cm — the cart turns tightly (R 11,9 m, 17 m sideways after 24 m)
    expect(sameRatio(G.patte.OM, G.patte.OB, G.patte.ON, G.patte.OC)).toBe(true);
    expect(straight({ ...G.patte, off: 0 })).toBe(true);
    const patte = cart(G.patte);
    expect(Math.round(patte.R * 10) / 10).toBe(11.9);
    expect(Math.round(drift(patte.R, 24))).toBe(17);
    // the Mini: 39,6/48 = 36,3/44 = 0,825 but M on the side of B — it turns
    expect(quotient(G.mini.OM, G.mini.OB)).toBe(0.825);
    expect(quotient(G.mini.ON, G.mini.OC)).toBe(0.825);
    expect(straight({ ...G.mini, sideM: -1 })).toBe(false);
    expect(straight(G.mini)).toBe(true);
    expect(holesOf(place('garage').set.copy)).toEqual([
      '$M, O, B$',
      '$N, O, C$',
      '0,825',
      '0,825',
      'dans le même ordre',
    ]);
  });
  it('the control tent: the gauge, the Requin, the quotients, the predictions, the Grillon, the Tortue', () => {
    const C = CONTROLE_SET;
    // the Banane: 50/70 = 55/77 = 5/7 — the chalk gauge in 7 parts puts both front wheels on mark 5
    expect(sameRatio(C.banane.OM, C.banane.OB, 5, 7)).toBe(true);
    expect(sameRatio(C.banane.ON, C.banane.OC, 5, 7)).toBe(true);
    expect((C.banane.OM * C.banane.n) / C.banane.OB).toBe(C.banane.mark);
    expect((C.banane.ON * C.banane.n) / C.banane.OC).toBe(C.banane.mark);
    expect(straight(C.banane)).toBe(true);
    // the Requin: red on mark 7 of 12, blue never on a mark (12 × 46 / 81 is not whole; no n ≤ 12 puts both on marks)
    expect((C.requin.OM * C.requin.n) / C.requin.OB).toBe(C.requin.mark);
    expect(Number.isInteger((C.requin.ON * C.requin.n) / C.requin.OC)).toBe(false);
    for (let n = 2; n <= 12; n += 1) {
      const both = [C.requin.OM / C.requin.OB, C.requin.ON / C.requin.OC].every(
        (k) => Math.abs(k * n - Math.round(k * n)) < 1e-9,
      );
      expect(both, `n = ${n}`).toBe(false);
    }
    const requin = cart(C.requin);
    expect(Math.round(requin.R * 10) / 10).toBe(59.5);
    expect(Math.round(drift(requin.R, 24) * 100) / 100).toBe(4.78);
    // the Fusée 0,82 = 0,82 straight; the Hérisson 0,58 against 0,5697… — 3,4 m into the bales
    expect(quotient(C.fusee.OM, C.fusee.OB)).toBe(0.82);
    expect(quotient(C.fusee.ON, C.fusee.OC)).toBe(0.82);
    expect(straight(C.fusee)).toBe(true);
    expect(quotient(C.herisson.OM, C.herisson.OB)).toBe(0.58);
    expect(Math.floor((C.herisson.ON / C.herisson.OC) * 10000) / 10000).toBe(0.5697);
    const her = cart(C.herisson);
    expect(Math.round(drift(her.R, 24) * 100) / 100).toBe(3.43);
    // the Tortue: 0,68 and 0,6848… round alike; 47,6 × 79 = 3 760,4 against 70 × 54,1 = 3 787; 1,2 m after 24 m
    expect(quotient(C.tortue.OM, C.tortue.OB)).toBe(0.68);
    expect(Math.round((C.tortue.ON / C.tortue.OC) * 100) / 100).toBe(0.68);
    expect(Math.round(C.tortue.OM * C.tortue.OC * 10) / 10).toBe(3760.4);
    expect(Math.round(C.tortue.OB * C.tortue.ON * 10) / 10).toBe(3787);
    const tortue = cart(C.tortue);
    expect(Math.round(tortue.R)).toBe(233);
    expect(Math.round(tortue.far)).toBe(233);
    expect(Math.round(drift(tortue.R, 24) * 10) / 10).toBe(1.2);
    expect(right(place('controle').set.tortueList)).toEqual(['À RÉGLER']);
    // the predictions: equal, not, equal, not
    expect(C.predict.map((c) => sameRatio(c.OM, c.OB, c.ON, c.OC))).toEqual([true, false, true, false]);
    expect(C.predict.map((c) => straight(c))).toEqual([true, false, true, false]);
    expect(C.predict.map((c) => quotient(c.OM, c.OB))).toEqual([0.94, 0.9, 0.54, 0.78]);
    // the Grillon: ON = 95 × 46,2 / 55 = 79,8; the inverse 46,2 × 55 / 95 ≈ 26,75; the difference 95 − 8,8 = 86,2
    const on = (C.grillon.OC * C.grillon.OM) / C.grillon.OB;
    expect(Math.round(on * 100) / 100).toBe(79.8);
    expect(sameRatio(C.grillon.OM, C.grillon.OB, 79.8, C.grillon.OC)).toBe(true);
    expect(Math.round(((C.grillon.OM * C.grillon.OB) / C.grillon.OC) * 100) / 100).toBe(C.grillon.inverse);
    expect(Math.round((C.grillon.OC - (C.grillon.OB - C.grillon.OM)) * 10) / 10).toBe(C.grillon.difference);
    // Tiago's differences on the Banane: 24 and 28
    expect([C.banane.OB - C.banane.OM, C.banane.OC - C.banane.ON]).toEqual([20, 22]);
    // the Libellule copy: 43,5/60 = 52,2/72 = 0,725
    expect(quotient(43.5, 60)).toBe(0.725);
    expect(quotient(52.2, 72)).toBe(0.725);
    expect(holesOf(place('controle').set.copy)).toEqual([
      '0,725',
      '0,725',
      'égaux',
      'dans le même ordre',
      'sont parallèles',
    ]);
  });
  it('the start line: the counter-cart, the hidden-rung fiches, the copy of the brevet', () => {
    const D = DEPART_SET;
    expect(D.team).toEqual(GARAGE_SET.team);
    // the counter-cart has the order and ONE ratio of the team (55/88), not the other (60/94): it turns
    expect(sameRatio(D.counter.OM, D.counter.OB, D.counter.ON, D.counter.OC)).toBe(false);
    const counter = cart(D.counter);
    expect(Math.round(counter.R)).toBe(90);
    expect(Math.round(drift(counter.R, 24) * 100) / 100).toBe(3.18);
    const S = place('depart').set;
    expect(S.predict.map((p) => p.id)).toEqual(['fusee', 'banane', 'mini']);
    for (const p of S.predict) expect(right(p.list), p.id).toHaveLength(1);
    expect(straight(S.predict[2].cart)).toBe(false);
    // the copy: 52,8/55 = 72/75 = 0,96; part 3 (beyond the programme) 62,9/66 ≈ 0,953
    expect(quotient(52.8, 55)).toBe(0.96);
    expect(quotient(72, 75)).toBe(0.96);
    expect(Math.round((62.9 / 66) * 1000) / 1000).toBe(0.953);
    expect(sameRatio(62.9, 66, 72, 75)).toBe(false);
    expect(holesOf(S.copy)).toEqual([
      '0,96',
      '0,96',
      'est parallèle à',
      'la réciproque du théorème de Thalès',
      '0,953',
      'n’est pas parallèle à',
      'la contraposée du théorème de Thalès',
    ]);
  });
  it('the windows’ examples, the check-up, the last round and its sort are right', () => {
    // window 2: 50/70 = 5/7 = 55/77 and 50 × 77 = 70 × 55
    expect(50 * 77).toBe(70 * 55);
    // window 3's exam: 0,96
    expect(quotient(52.8, 55)).toBe(0.96);
    // check-up
    expect(quotient(19, 25)).toBe(0.76);
    expect(Math.round((25 / 19) * 100) / 100).toBe(1.32);
    expect(sameRatio(17, 20, 45.9, 54)).toBe(true);
    expect(17 * 54).toBe(Math.round(20 * 45.9 * 10) / 10);
    // rush
    expect(quotient(14.4, 30)).toBe(0.48);
    expect(quotient(18.5, 37)).toBe(0.5);
    expect(quotient(30.4, 38)).toBe(0.8);
    expect(Math.round((46 / 0.8) * 10) / 10).toBe(57.5);
    expect(Math.round(46 * 0.8 * 10) / 10).toBe(36.8);
    expect(Math.round((46 + (38 - 30.4)) * 10) / 10).toBe(53.6);
    expect(STORY.rush.questions[3].right).toBe('$57{,}5$');
    // the sort: parallel, not (order), not (ratios), parallel (nested)
    expect(sameRatio(23, 40, 39.1, 68)).toBe(true);
    expect(sameRatio(30.4, 32, 51.3, 54)).toBe(true);
    expect(pattern('M, O, B') === pattern('O, N, C')).toBe(false);
    expect(sameRatio(29.7, 44, 35.6, 52)).toBe(false);
    expect(Math.round(29.7 * 52 * 10) / 10).not.toBe(Math.round(44 * 35.6 * 10) / 10);
    expect(sameRatio(22, 40, 20.9, 38)).toBe(true);
    expect(pattern('O, M, B') === pattern('O, N, C')).toBe(true);
    expect(STORY.rush.sort.map((n) => right(n.choices)[0])).toEqual([
      'parallèles',
      'pas parallèles',
      'pas parallèles',
      'parallèles',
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
    const lists = (set) => Object.entries(set).filter(([, v]) => Array.isArray(v) && v[0]?.text);
    for (const p of STORY.places)
      for (const [k, v] of lists(p.set)) {
        expect(
          v.filter((c) => c.right),
          `${p.id}.${k}`,
        ).toHaveLength(1);
        for (const c of v.filter((x) => !x.right)) expect(c.why?.length, `${p.id}.${k}`).toBeGreaterThan(5);
      }
  });
  it('the words « réciproque » and « contraposée » wait for window 3 and place 3', () => {
    const early = JSON.stringify({
      hook: [STORY.hook.ask, STORY.hook.answers, STORY.hook.after],
      check: STORY.check,
      garage: [place('garage').set, STORY.talk.garage],
      controle: [place('controle').set, STORY.talk.controle],
      windows: [STORY.windows[K.ordre], STORY.windows[K.rapports]],
    });
    expect(early).not.toMatch(/réciproque|contraposée/i);
    expect(JSON.stringify(STORY.windows[K.preuve])).toMatch(/réciproque/);
    // P4 is always marked beyond the programme
    expect(STORY.windows[K.preuve].trap).toMatch(/Hors programme en 2020, au programme en 2028/);
    expect(place('depart').set.copy.ask).toMatch(/Hors programme/);
  });
  it('every formula of the story is KaTeX: no bare calculation, no lone backslash outside the dollars', () => {
    const texts = [];
    const walk = (v) => {
      if (typeof v === 'string') texts.push(v);
      else if (typeof v === 'function') texts.push(String(v(1.5, 2.5, 3.5)));
      else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => k !== 'formula' && walk(x));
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
  it('compares with the chapter’s other stories only, and there are some', () => {
    expect(stories.length).toBeGreaterThanOrEqual(1);
    for (const s of stories) expect(s.file).toMatch(/thales-et-triangles-semblables\//);
  });
  // the rule D12: a pair of numbers both ≥ 10 of the world must not stand on one line of another story or of the bank
  it('no pair of the world (both numbers ≥ 10) stands on one line of another story or of the bank', () => {
    const G = GARAGE_SET;
    const C = CONTROLE_SET;
    const four = (c) => [
      [c.OM, c.OB],
      [c.ON, c.OC],
      [c.OM, c.ON],
      [c.OB, c.OC],
    ];
    const pairs = [
      ...four(HOOK),
      ...four(G.team),
      [G.seat.red, G.seat.blue],
      [G.team.OC, G.team.r],
      ...G.predict.flatMap(four),
      ...four(G.patte),
      ...four(G.mini),
      ...four(C.banane),
      ...four(C.requin),
      ...four(C.fusee),
      ...four(C.herisson),
      ...four(C.tortue),
      ...C.predict.flatMap(four),
      [C.grillon.OM, C.grillon.OB],
      [C.grillon.OC, 79.8],
      [C.grillon.inverse, C.grillon.OC],
      [C.grillon.difference, C.grillon.OC],
      [3760.4, 3787],
      [DEPART_SET.counter.ON, DEPART_SET.counter.OC],
      [43.5, 60],
      [52.2, 72],
      [52.8, 55],
      [72, 75],
      [62.9, 66],
      [17, 20],
      [45.9, 54],
      [30.4, 38],
      [46, 57.5],
      [14.4, 30],
      [18.5, 37],
      [23, 40],
      [39.1, 68],
      [30.4, 32],
      [51.3, 54],
      [29.7, 44],
      [35.6, 52],
      [22, 40],
      [33, 60],
    ].filter((p) => p.every((n) => Math.abs(n) >= 10) && p[0] !== p[1]);
    expect(pairs.length).toBeGreaterThanOrEqual(80);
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
    expect(lines.length).toBeGreaterThan(80);
    for (const [id, l] of lines) {
      expect(l.say, id).toBeTruthy();
      expect(l.say, id).not.toMatch(/[$\\{}=<>+×÷−€&_;²^/∥]|TODO|undefined|\d-\d|\bMme\b|\bM\. [A-Z]/);
      expect(l.screen, id).toBeTruthy();
      expect(l.say, id).not.toMatch(/\bfaux\b/i);
    }
  });
  it('a formula and a unit are read the way they are said', () => {
    expect(spoken('$\\dfrac{OM}{OB} = 0{,}625$')).toBe('O M sur O B est égal à 0,625');
    expect(spoken('$(MN) \\parallel (BC)$')).toBe('la droite M N est parallèle à la droite B C');
    expect(spoken('$\\dfrac{OM}{OB} \\neq \\dfrac{ON}{OC}$')).toBe('O M sur O B n’est pas égal à O N sur O C');
    expect(spoken('$[MB]$')).toBe('le segment M B');
    expect(spoken('$42 \\times 77 = 66 \\times 49$')).toBe('42 fois 77 est égal à 66 fois 49');
    expect(spoken('$\\dfrac{OR}{OT} \\approx 0{,}953$')).toBe('O R sur O T environ 0,953');
    // a fraction of decimals: its comma is read before the fraction (the ear heard « 25,530 » once)
    expect(spoken('$\\dfrac{25{,}5}{30}$')).toBe('25,5 sur 30');
    expect(STORY.voice.lines['check-q3'].say).toMatch(/45,9 sur 54/);
    // a unit after a number is a word, never inside a word: « 60 cm » but not « commissaire », « mètres »
    expect(spoken('60 cm et 1,2 m, puis 1 m.')).toBe('60 centimètres et 1,2 mètre, puis 1 mètre.');
    expect(spoken('À 13,12 m du boulon, 24 m de piste.')).toBe('À 13,12 mètres du boulon, 24 mètres de piste.');
    expect(spoken('Les 3 marches mènent au 2 mai.')).toBe('Les 3 marches mènent au 2 mai.');
    expect(spoken('M. Lefèvre et Mme Carvalho')).toBe('Monsieur Lefèvre et Madame Carvalho');
    for (const l of Object.values(STORY.voice.lines))
      expect(l.say).not.toMatch(/ètres?ètre|mètres\p{L}|centimètre[a-rt-z]/u);
  });
  it('the options of a question are never read: a check-up line is its question only', () => {
    const q1 = STORY.voice.lines['check-q1'];
    expect(q1.say).not.toMatch(/M, B, O/);
  });
});
