import { describe, expect, it } from 'vitest';
import {
  answerOf,
  askTex,
  ballOf,
  checkSolid,
  COEFS,
  cut,
  handlesOf,
  holdTex,
  isChoice,
  jarTop,
  litres,
  mustChoose,
  outcomeOf,
  placeOf,
  playOf,
  rowTex,
  runWords,
  setHandle,
  startHis,
  stepChoice,
  totalOf,
  volOf,
  winOf,
} from './solid';

const S = { host: 'Le maître-nageur' };
const near = (a, b) => expect(a).toBeCloseTo(b, 6);
const ball = (r) => ({ s: 'ball', r });
const half = (r, more = {}) => ({ s: 'half', r, ...more });
const cyl = (r, h, more = {}) => ({ s: 'cyl', r, h, ...more });
const cone = (r, h, more = {}) => ({ s: 'cone', r, h, ...more });
const box = (a, b, h) => ({ s: 'box', a, b, h });
const pyr = (a, b, h, more = {}) => ({ s: 'pyr', a, b, h, ...more });

describe('solid — the volume of a piece, of a solid', () => {
  it('each piece has its formula, in π for the round ones', () => {
    expect(volOf(ball(3))).toEqual({ k: 36, pi: true });
    expect(volOf(half(3))).toEqual({ k: 18, pi: true });
    expect(volOf(cyl(2, 5))).toEqual({ k: 20, pi: true });
    expect(volOf(cone(3, 4))).toEqual({ k: 12, pi: true });
    expect(volOf(box(4, 3, 5))).toEqual({ k: 60, pi: false });
    expect(volOf(pyr(3, 3, 4))).toEqual({ k: 12, pi: false });
    near(litres(volOf(ball(3))), 36 * Math.PI);
    near(ballOf(3), 36 * Math.PI);
    expect(litres(volOf(box(4, 3, 5)))).toBe(60);
  });
  it('pieces are added, a hole is taken away', () => {
    expect(totalOf([cyl(3, 4), half(3)])).toEqual({ k: 54, pi: true });
    expect(totalOf([cyl(3, 4), half(3, { hole: true })])).toEqual({ k: 18, pi: true });
    expect(totalOf([box(6, 6, 5), pyr(6, 6, 4, { hole: true })])).toEqual({ k: 132, pi: false });
  });
  it('the jar is graduated above what it receives', () => {
    expect(jarTop(113.1)).toBe(200);
    expect(jarTop(4.19)).toBe(5);
    expect(jarTop(33.5)).toBe(50);
    expect(jarTop(904.8)).toBe(2000);
    expect(jarTop(60)).toBe(100);
  });
  it('a piece is named by where it stands', () => {
    const P = [cyl(3, 4), cone(3, 2), half(2, { hole: true })];
    expect(placeOf(P, 0)).toBe('La partie du bas');
    expect(placeOf(P, 1)).toBe('La partie du haut');
    expect(placeOf(P, 2)).toBe('Le creux');
    expect(placeOf([cyl(3, 4), cyl(2, 2), cone(2, 3)], 1)).toBe('La partie du milieu');
    expect(placeOf([cyl(3, 4), half(2, { hole: true })], 0)).toBe('Le solide');
  });
});

describe('solid — a ball lowered into the basin', () => {
  const G = { kind: 'dip', need: 3, pool: [{}] };
  it('he sets its radius, inside the range', () => {
    expect(handlesOf(G, {})).toEqual(['r']);
    const his = startHis(G, {});
    expect(his).toEqual({ r: 2 });
    expect(setHandle(G, his, 'r', 9)).toEqual({ r: 6 });
    expect(setHandle(G, his, 'r', 0)).toEqual({ r: 1 });
    expect(setHandle(G, his, 'r', 2)).toBe(his);
  });
  it('the jar receives its volume, and a radius is measured once', () => {
    const o = outcomeOf(G, {}, { r: 3 }, []);
    expect(o.ok).toBe(true);
    near(o.level, 36 * Math.PI);
    expect(playOf(G, {}, { r: 3 }, o)).toEqual([{ down: true }, { down: true, pour: true }]);
    expect(rowTex(G, {}, o, { r: 3 })).toContain('113{,}1');
    expect(rowTex(G, {}, o, { r: 3 })).toContain('4{,}19');
    expect(runWords(S, G, {}, o, { r: 3 })).toContain('3^3 = 27');
    const again = outcomeOf(G, {}, { r: 3 }, [3]);
    expect(again).toMatchObject({ ok: false, why: 'seen' });
    expect(playOf(G, {}, { r: 3 }, again)).toEqual([]);
    expect(runWords(S, G, {}, again, { r: 3 })).toContain('déjà');
  });
  it('the demo lowers a radius not yet seen', () => {
    expect(winOf(G, {}, [])).toEqual({ r: 1 });
    expect(winOf(G, {}, [1, 2])).toEqual({ r: 3 });
  });
});

describe('solid — the formula of the ball', () => {
  const G = { kind: 'law', pool: [{ r: 3 }, { r: 2 }] };
  const n = { r: 3 };
  it('two words to choose: the number in front of π, the power of the radius', () => {
    expect(handlesOf(G, n)).toEqual(['coef', 'exp']);
    expect(isChoice(G, 'coef')).toBe(true);
    const his = startHis(G, n);
    expect(his).toEqual({ coef: -1, exp: -1 });
    expect(mustChoose(G, n, his)).toMatch(/Choisis/);
    expect(setHandle(G, his, 'coef', 9)).toBe(his);
    expect(stepChoice(G, his, 'coef', 1)).toBe(0);
    expect(stepChoice(G, his, 'coef', -1)).toBe(COEFS.length - 1);
    expect(askTex(G, n, his)).toContain('\\ldots');
  });
  it('HIS formula is computed for this ball and set beside what the jar receives', () => {
    const win = winOf(G, n);
    expect(COEFS[win.coef]).toEqual([4, 3]);
    expect(answerOf(G, n)).toEqual([4, 3, 3, 3]);
    const ok = outcomeOf(G, n, win);
    expect(ok.ok).toBe(true);
    near(ok.said, ok.level);
    expect(runWords(S, G, n, ok, win)).toContain('\\dfrac{4}{3}');
    // 4 × π × r² (the area of the sphere): another number, for this ball
    const his = { coef: 5, exp: 0 };
    const off = outcomeOf(G, n, his);
    expect(off).toMatchObject({ ok: false, why: 'value', values: [4, 1, 2, 3] });
    near(off.said, 36 * Math.PI);
    // … which is why a ball of radius 3 is refused: two formulas of the list would give its volume
    expect(() => checkSolid({ goals: [G] })).toThrow(/ONE formula/);
    expect(() => checkSolid({ goals: [{ kind: 'law', pool: [{ r: 2 }, { r: 5 }] }] })).not.toThrow();
  });
  it('a diameter on the figure: he also chooses the number he raises to the power', () => {
    const D = {
      kind: 'law',
      pool: [
        { r: 5, diam: true },
        { r: 7, diam: true },
      ],
    };
    const m = D.pool[0];
    expect(() => checkSolid({ goals: [D] })).not.toThrow();
    expect(handlesOf(D, m)).toEqual(['coef', 'base', 'exp']);
    expect(mustChoose(D, m, { coef: 3, base: -1, exp: 1 })).toMatch(/élèves/);
    expect(winOf(D, m)).toEqual({ coef: 3, exp: 1, base: 0 });
    expect(answerOf(D, m)).toEqual([4, 3, 3, 5]);
    expect(outcomeOf(D, m, winOf(D, m)).ok).toBe(true);
    const his = { coef: 3, base: 1, exp: 1 };
    const off = outcomeOf(D, m, his);
    expect(off).toMatchObject({ ok: false, why: 'diam', values: [4, 3, 3, 10] });
    near(off.said, (4 / 3) * Math.PI * 1000);
    expect(askTex(D, m, his)).toContain('10^3');
    expect(runWords(S, D, m, off, his)).toContain('diamètre');
    // a diameter whose square or cube would give the volume by another formula is refused: 8² = 4³
    expect(() => checkSolid({ goals: [{ kind: 'law', pool: [{ r: 4, diam: true }] }] })).toThrow(/ONE formula/);
  });
  it('a miss never writes what the jar measured', () => {
    const m = { r: 2 };
    const his = { coef: 2, exp: 1 }; // π × r³
    const off = outcomeOf(G, m, his);
    expect(off.ok).toBe(false);
    const said = runWords(S, G, m, off, his);
    expect(said).toContain('25{,}1');
    expect(said).toContain('plus');
    expect(said).not.toContain('33{,}5');
    expect(holdTex(G, m, off, his)).not.toContain('33{,}5');
    expect(holdTex(G, m, off, his)).toContain('<');
    expect(playOf(G, m, his, off)).toHaveLength(4);
    expect(playOf(G, m, his, off)[3]).toMatchObject({ mark: true, down: true, pour: true });
  });
});

describe('solid — an exact volume, in π', () => {
  const G = { kind: 'exact', pool: [{ P: [ball(3)] }, { P: [half(3)] }] };
  it('he writes the number in front of π', () => {
    const n = { P: [ball(3)] };
    expect(startHis(G, n)).toEqual({ k: 0 });
    expect(mustChoose(G, n, { k: 0 })).toMatch(/nombre/);
    expect(answerOf(G, n)).toEqual([36]);
    const ok = outcomeOf(G, n, { k: 36 });
    expect(ok.ok).toBe(true);
    expect(runWords(S, G, n, ok, { k: 36 })).toContain('valeur exacte');
    expect(holdTex(G, n, ok, { k: 36 })).toContain('36\\pi');
  });
  it('his miss is named from HIS number: the diameter, the whole ball, the cylinder', () => {
    const d = { P: [ball(3)], diam: true };
    expect(outcomeOf(G, d, { k: 288 }).why).toBe('diam');
    expect(runWords(S, G, d, outcomeOf(G, d, { k: 288 }), { k: 288 })).toContain('diamètre');
    const h = { P: [half(3)] };
    expect(outcomeOf(G, h, { k: 36 }).why).toBe('whole');
    expect(runWords(S, G, h, outcomeOf(G, h, { k: 36 }), { k: 36 })).toContain('moitié');
    const c = { P: [cone(3, 4)] };
    expect(outcomeOf(G, c, { k: 36 }).why).toBe('third');
    const other = outcomeOf(G, h, { k: 20 });
    expect(other.why).toBe('value');
    const said = runWords(S, G, h, other, { k: 20 });
    expect(said).toContain('20\\pi');
    expect(said).toContain('moins');
    expect(said).not.toContain('56{,}5');
  });
});

describe('solid — a display rounded', () => {
  const G = {
    kind: 'approx',
    pool: [
      { k: 36, digits: 0 },
      { k: 36, digits: 1 },
    ],
  };
  it('to the unit, to the tenth', () => {
    expect(handlesOf(G, { k: 36, digits: 0 })).toEqual(['u']);
    expect(handlesOf(G, { k: 36, digits: 1 })).toEqual(['u', 't']);
    expect(answerOf(G, { k: 36, digits: 0 })).toEqual([113]);
    expect(answerOf(G, { k: 36, digits: 1 })).toEqual([1131]);
    expect(winOf(G, { k: 36, digits: 1 })).toEqual({ u: 113, t: 1 });
    expect(outcomeOf(G, { k: 36, digits: 1 }, { u: 113, t: 1 }).ok).toBe(true);
    near(cut(113.0973, 1), 113);
  });
  it('a display that is cut is not rounded', () => {
    // 12π = 37,699…: cut to the unit it gives 37, rounded it gives 38
    const n = { k: 12, digits: 0 };
    const o = outcomeOf(G, n, { u: 37 });
    expect(o).toMatchObject({ ok: false, why: 'cut' });
    expect(runWords(S, G, n, o, { u: 37 })).toContain('coupé');
    expect(runWords(S, G, n, o, { u: 37 })).not.toContain('38');
    expect(outcomeOf(G, n, { u: 38 }).ok).toBe(true);
    expect(outcomeOf(G, n, { u: 40 }).why).toBe('value');
    expect(playOf(G, n, { u: 37 }, o)).toEqual([{ zoom: true }]);
  });
});

describe('solid — a solid taken apart', () => {
  const G = {
    kind: 'parts',
    shapes: [0, 1, 2, 3],
    pool: [{ P: [cyl(3, 4), half(3)] }, { P: [cyl(2, 5), cone(2, 3)] }],
  };
  const n = { P: [cyl(3, 4), cone(3, 2), half(2, { hole: true })] };
  it('he names each piece among the names offered', () => {
    expect(handlesOf(G, n)).toEqual(['p0', 'p1', 'p2']);
    const his = startHis(G, n);
    expect(mustChoose(G, n, his)).toMatch(/nom/);
    expect(setHandle(G, his, 'p0', 5)).toBe(his);
    expect(setHandle(G, his, 'p0', 2)).toMatchObject({ p0: 2 });
    expect(winOf(G, n)).toEqual({ p0: 2, p1: 3, p2: 1 });
    expect(answerOf(G, n)).toEqual([2, 3, 1]);
  });
  it('the pieces come apart one by one, up to the first he named wrongly', () => {
    const win = winOf(G, n);
    const ok = outcomeOf(G, n, win);
    expect(playOf(G, n, win, ok)).toEqual([
      { apart: 1, pass: true },
      { apart: 2, pass: true },
      { apart: 3, pass: true },
    ]);
    expect(runWords(S, G, n, ok, win)).toContain('creusé par une demi-boule');
    const his = { p0: 2, p1: 1, p2: 1 };
    const off = outcomeOf(G, n, his);
    expect(off).toMatchObject({ ok: false, why: 'name', at: 1 });
    expect(playOf(G, n, his, off)).toEqual([
      { apart: 1, pass: true },
      { apart: 2, pass: false },
    ]);
    // the words speak of the name HE gave, never of the piece's own name
    const said = runWords(S, G, n, off, his);
    expect(said).toContain('La partie du haut n’est pas une demi-boule');
    expect(said).not.toContain('cône');
  });
});

describe('solid — an assembly, a hollowed solid', () => {
  const G = { kind: 'total', pool: [{ P: [cyl(3, 4), half(3)] }, { P: [cyl(3, 4), cone(3, 4, { hole: true })] }] };
  it('two full pieces: the volumes are added', () => {
    const n = G.pool[0];
    expect(handlesOf(G, n)).toEqual(['op', 'k']);
    expect(isChoice(G, 'op')).toBe(true);
    expect(isChoice(G, 'k')).toBe(false);
    expect(mustChoose(G, n, startHis(G, n))).toMatch(/s’ajoutent/);
    expect(mustChoose(G, n, { op: 0, k: 0 })).toMatch(/nombre/);
    expect(winOf(G, n)).toEqual({ op: 0, k: 54 });
    const ok = outcomeOf(G, n, { op: 0, k: 54 });
    expect(ok.ok).toBe(true);
    expect(runWords(S, G, n, ok, { op: 0, k: 54 })).toContain('s’ajoutent');
    const off = outcomeOf(G, n, { op: 1, k: 18 });
    expect(off.why).toBe('op');
    expect(runWords(S, G, n, off, { op: 1, k: 18 })).toContain('retranché');
  });
  it('a hole: its volume is taken away', () => {
    const n = G.pool[1];
    expect(winOf(G, n)).toEqual({ op: 1, k: 24 });
    const off = outcomeOf(G, n, { op: 0, k: 48 });
    expect(off.why).toBe('op');
    expect(runWords(S, G, n, off, { op: 0, k: 48 })).toContain('pas de matière');
    const value = outcomeOf(G, n, { op: 1, k: 30 });
    expect(value.why).toBe('value');
    expect(rowTex(G, n, value, { op: 1, k: 30 })).toBe('V_1 - V_2 = 30\\pi');
  });
  it('straight pieces are written without π', () => {
    const H = { kind: 'total', pool: [{ P: [box(6, 6, 5), pyr(6, 6, 4)] }] };
    const n = H.pool[0];
    expect(winOf(H, n)).toEqual({ op: 0, k: 228 });
    const ok = outcomeOf(H, n, { op: 0, k: 228 });
    expect(ok.said).toBe(228);
    expect(askTex(H, n, { op: 0, k: 228 })).not.toContain('\\pi');
    expect(holdTex(H, n, ok, { op: 0, k: 228 })).toContain('228');
  });
});

describe('solid — checkSolid refuses what the scene cannot play', () => {
  const place = (goal) => ({ goals: [goal] });
  it('gives a host and a pool to a `dip`', () => {
    const S2 = checkSolid(place({ kind: 'dip', need: 3 }));
    expect(S2.host).toBe('Le maître-nageur');
    expect(S2.goals[0].pool).toEqual([{}]);
  });
  it('refuses data it cannot play', () => {
    expect(() => checkSolid({ goals: [] })).toThrow();
    expect(() => checkSolid(place({ kind: 'nope', pool: [{}] }))).toThrow(/kind/);
    expect(() => checkSolid(place({ kind: 'dip', need: 9 }))).toThrow(/radii/);
    expect(() => checkSolid(place({ kind: 'exact', pool: [{ P: [ball(2)] }] }))).toThrow(/whole number of π/);
    expect(() => checkSolid(place({ kind: 'exact', pool: [{ P: [box(2, 2, 2)] }] }))).toThrow(/round/);
    expect(() => checkSolid(place({ kind: 'exact', pool: [{ P: [cyl(2, 3)], diam: true }] }))).toThrow(/diameter/);
    expect(() => checkSolid(place({ kind: 'exact', once: true, pool: [{ P: [ball(3)] }] }))).toThrow(/another/);
    expect(() => checkSolid(place({ kind: 'approx', pool: [{ k: 36, digits: 2 }] }))).toThrow();
    expect(() => checkSolid(place({ kind: 'parts', pool: [{ P: [ball(3)] }] }))).toThrow(/two or three/);
    expect(() => checkSolid(place({ kind: 'parts', shapes: [0, 1], pool: [{ P: [cyl(3, 4), half(3)] }] }))).toThrow(
      /name/,
    );
    expect(() => checkSolid(place({ kind: 'total', pool: [{ P: [cyl(3, 4), box(2, 2, 2)] }] }))).toThrow(/round/);
    expect(() => checkSolid(place({ kind: 'total', pool: [{ P: [half(3), cyl(3, 4, { hole: true })] }] }))).toThrow(
      /handle/,
    );
    expect(() => checkSolid(place({ kind: 'total', pool: [{ P: [cyl(3, 4, { hole: true }), half(3)] }] }))).toThrow(
      /full/,
    );
    expect(() => checkSolid(place({ kind: 'exact', pool: [{ P: [ball(3)] }, { P: [ball(3)] }] }))).toThrow(/once/);
  });
});
