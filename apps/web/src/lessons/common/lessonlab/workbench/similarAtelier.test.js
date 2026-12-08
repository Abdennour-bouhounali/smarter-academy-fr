// « L’atelier des triangles semblables »: the numbers in French, the geometry, every situation's data (true,
// consistent, its twin truly not similar, its bench computing what the story says), the copy he moves, the tiles, the
// two angles, the detective, the links — and the atelier drawn in each view, with its hooks and French typography.
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('katex/dist/katex.min.css', () => ({}));
const L = await import('./similarAtelier');
const { SimilarAtelier } = await import('./tools/SimilarAtelier');
const { typographyErrors } = await import('../../gameworld/kit/authoring/test/suites');

const draw = (state) =>
  renderToString(
    createElement(SimilarAtelier, { state, setState: () => {}, lessonCode: 'triangles-semblables' }),
  ).replaceAll('<!-- -->', '');
const dist = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
const close = (a, b) => expect(Math.abs(a - b)).toBeLessThan(1e-6);

describe('the numbers in French', () => {
  it('comma, thin space between thousands, exact or « … », fractions of small terms', () => {
    expect(L.numTex(7.5)).toBe('7{,}5');
    expect(L.numTex(25000)).toBe('25\\,000');
    expect(L.numTex(0.25)).toBe('0{,}25');
    expect(L.numText(100000)).toBe('100 000');
    expect(L.lenTex(Math.sqrt(13))).toBe('3{,}6\\ldots');
    expect(L.lenTex(263.21)).toBe('263{,}21');
    expect(L.ratioTex(1.5)).toBe('1{,}5');
    expect(L.ratioTex(5 / 3)).toBe('\\dfrac{5}{3}');
    expect(L.eqTex(29.61)).toBe('= 29{,}61');
    expect(L.eqTex(1 / 3)).toBe('\\approx 0{,}33');
    expect(L.angTex(90)).toBe('90^\\circ');
    expect(L.angTex(Math.acos(0.6) * (180 / Math.PI))).toBe('\\approx 53{,}1^\\circ');
  });
});

describe('one triangle', () => {
  it('its vertices are at the distances of its sides; its angles make 180°', () => {
    for (const s of [
      [4, 6, 5],
      [2, 3, Math.hypot(2, 3)],
      [16, 10, 10],
      [0.75, 0.4, 0.85],
    ]) {
      const [A, B, C] = L.placeTri(s);
      close(dist(A, B), s[0]);
      close(dist(B, C), s[1]);
      close(dist(C, A), s[2]);
      expect(C.y).toBeGreaterThan(0);
      close(
        L.anglesOf(s).reduce((t, a) => t + a, 0),
        180,
      );
    }
    close(L.anglesOf([2, 3, Math.hypot(2, 3)])[1], 90);
    close(L.areaOf([13, 10, 13]), 60);
    expect(L.isTriangle([1, 2, 3])).toBe(false);
    expect(L.sideName('EFD', 1)).toBe('DF');
    expect(L.order([5, 3, 4])).toEqual([1, 2, 0]);
    expect(L.anglesTex(L.triOf('ABC', [2, 3, Math.hypot(2, 3)]))).toContain('\\widehat{B} = 90^\\circ');
  });
});

describe('the situations', () => {
  it('« À moi » first, at least eight real ones, each id once, a picture each', () => {
    expect(L.SITUATIONS[0].id).toBe('free');
    expect(L.SITUATIONS.length).toBeGreaterThanOrEqual(11);
    expect(new Set(L.SITUATIONS.map((s) => s.id)).size).toBe(L.SITUATIONS.length);
  });
  it('the big triangle is ABC × k exactly; the twin is a triangle that is NOT similar', () => {
    for (const s of L.SITUATIONS) {
      expect(L.isTriangle(s.small), s.id).toBe(true);
      expect(L.isTriangle(s.big), s.id).toBe(true);
      expect(L.isTriangle(s.twin.big), s.id).toBe(true);
      s.small.forEach((v, j) => close((s.big[j] * s.f) / v, s.k));
      expect([...s.names2].sort().join(''), s.id).toBe('DEF');
      const P = L.pairOf(s);
      expect(P.prop, s.id).toBe(true);
      P.ranked.forEach((r) => close(r.q, s.k));
      // equal angles wear the same colour: every angle of the big one has its twin in ABC
      expect(
        P.c2.every((c) => c >= 0),
        s.id,
      ).toBe(true);
      const T = L.pairOf(s, true);
      expect(T.prop, s.id).toBe(false);
      expect(L.sameAngles(T.t1.ang, T.t2.ang), s.id).toBe(false);
    }
  });
  it('the true numbers of the stories', () => {
    const S = Object.fromEntries(L.SITUATIONS.map((s) => [s.id, s]));
    const bench = (id, x) => S[id].bench.calc(x);
    close(bench('shadow', 219), 146); // Khéops, 146 m
    close(bench('kheops', 43.8), 219);
    close(bench('map', 6), 1.5);
    close(bench('photo', 4.5), 7.5);
    close(bench('plane', 12), 18);
    close(bench('truss', 10), 5);
    close(bench('sail', 25), 5);
    close(bench('pizza', 39), 135); // the large part: 60 × 1,5²
    close(bench('sign', 150), 450);
    close(bench('tent', 2.4), 1.6);
    close(bench('ramp', 0.8), 1.5);
    close(bench('copier', 21), 29.61);
    close(S.map.k, 25000);
    close(S.kheops.big[0], 230);
    close(L.areaOf(S.pizza.small), 60);
    close(L.areaOf(S.pizza.big), 135);
    close(L.anglesOf(S.sign.small)[0], 60);
    close(L.anglesOf(S.ramp.small)[1], 90);
    close(L.anglesOf(S.copier.small)[1], 90);
  });
  it('every bench starts inside its range, on its grid', () => {
    for (const s of L.SITUATIONS.slice(1)) {
      const b = s.bench;
      expect(b.x0, s.id).toBeGreaterThanOrEqual(b.min);
      expect(b.x0, s.id).toBeLessThanOrEqual(b.max);
      close(Math.round((b.x0 - b.min) / b.step) * b.step + b.min, b.x0);
    }
  });
  it('his own triangle stays a triangle; its twin is one unit off', () => {
    expect(L.setFreeSide([4, 6, 5], 0, 20)).toEqual([4, 6, 5]);
    expect(L.setFreeSide([4, 6, 5], 0, 7)).toEqual([7, 6, 5]);
    expect(L.setFreeSide([4, 6, 5], 1, 1)).toEqual([4, 2, 5]);
    const f = L.freeSit([3, 4, 5], 2);
    expect(f.big).toEqual([6, 8, 10]);
    expect(f.twin.big).toEqual([6, 8, 11]);
    expect(L.pairOf(f).prop).toBe(true);
    expect(L.pairOf(f, true).prop).toBe(false);
  });
  it('every sentence keeps French typography', () => {
    const texts = [];
    for (const s of L.SITUATIONS) {
      texts.push(s.name, s.line, s.twin.name);
      if (s.bench) texts.push(s.bench.say(s.bench.x0, s.bench.calc(s.bench.x0)), s.bench.label);
      const P = L.pairOf(s);
      texts.push(...L.coverWords(P, L.startPose(s), L.coverOf(s, P, L.startPose(s))));
      texts.push(...L.pairWords(P, L.rankLinks(P)), ...L.pairWords(L.pairOf(s, true), [[0, 0]]));
      texts.push(...L.scaleWords(s, 1.5, L.tilesOf(s.small, 1.5)), ...L.scaleWords(s, 2, L.tilesOf(s.small, 2)));
      const D = L.detective(s.small, s.big, s.f, true);
      texts.push(...L.detWords(D, true), ...L.detWords(L.detective([1, 1, 5], s.big, s.f, false), false));
    }
    texts.push(...L.twoWords(true), ...L.twoWords(false), ...L.pairWords(L.pairOf(L.SITUATIONS[0]), []));
    for (const t of texts) {
      expect(typographyErrors(t), t).toEqual([]);
      expect(t, t).not.toMatch(/undefined|NaN|null/);
      expect(t, t).not.toMatch(/\d (€|%|°|km|cm|m)\b/);
    }
  });
});

describe('« Superposer »: the copy he moves', () => {
  it('the ladder of « ÷ r » holds k, in order; one notch at a time; nearest rung', () => {
    for (const s of L.SITUATIONS) {
      const lad = L.ladderOf(s.k);
      expect(
        lad.some((v) => L.same(v, s.k)),
        s.id,
      ).toBe(true);
      expect([...lad].sort((a, b) => a - b)).toEqual(lad);
      expect(lad.length).toBeGreaterThanOrEqual(4);
    }
    const lad = L.ladderOf(1.5);
    expect(L.stepR(1.5, 1, lad)).toBe(2);
    expect(L.stepR(1.5, -1, lad)).toBe(1.25);
    expect(L.snapR(1.45, lad)).toBe(1.5);
    expect(L.stepR(lad.at(-1), 1, lad)).toBe(lad.at(-1));
  });
  it('the copy covers ABC exactly when it has k, no turn, no flip, and sits on it', () => {
    for (const s of L.SITUATIONS) {
      const P = L.pairOf(s);
      const start = L.startPose(s);
      expect(L.coverOf(s, P, start).covers, s.id).toBe(false);
      const on = { ...start, ...L.COVER.c1, rot: 360, flip: false, r: s.k };
      const C = L.coverOf(s, P, on);
      expect(C.covers, s.id).toBe(true);
      C.bars.forEach((b) => close(b, 1));
      // drawn: the copy's vertices are ABC's
      const a = L.drawTri(s.small, { ...L.COVER.c1, g: C.g1 });
      const b = L.drawTri(P.t2.s, { ...L.COVER.c1, g: C.g2 });
      a.forEach((p, i) => expect(dist(p, b[i])).toBeLessThan(1e-6));
      expect(L.coverOf(s, P, { ...on, flip: true }).covers).toBe(false);
      expect(L.coverOf(s, P, { ...on, rot: 15 }).covers).toBe(false);
      // the twin: no pose covers, its bars never move together
      const T = L.pairOf(s, true);
      const CT = L.coverOf(s, T, on);
      expect(CT.covers, s.id).toBe(false);
      expect(L.same(CT.bars[0], CT.bars[2]) && L.same(CT.bars[0], CT.bars[1])).toBe(false);
    }
  });
  it('the board holds ABC and the copy at first', () => {
    for (const s of L.SITUATIONS) {
      const C = L.coverOf(s, L.pairOf(s), L.startPose(s));
      for (const p of L.drawTri(s.small, { ...L.COVER.c1, g: C.g1 })) {
        expect(p.x).toBeGreaterThan(0);
        expect(p.x).toBeLessThan(L.COVER.w / 2);
        expect(p.y).toBeGreaterThan(0);
        expect(p.y).toBeLessThan(L.COVER.h);
      }
      const pose = L.startPose(s);
      for (const twin of [false, true]) {
        const big = twin ? s.twin.big : s.big;
        const pts = L.drawTri(big, { x: pose.x, y: pose.y, g: (C.g1 * s.f) / pose.r, rot: pose.rot, sx: -1 });
        for (const p of pts) {
          expect(p.x, s.id).toBeGreaterThan(L.COVER.w / 2 - 20);
          expect(p.x, s.id).toBeLessThan(L.COVER.w - 10);
          expect(p.y, s.id).toBeGreaterThan(10);
          expect(p.y, s.id).toBeLessThan(L.COVER.h - 10);
        }
      }
    }
  });
  it('snaps onto ABC when close, turns are read in [0, 360)', () => {
    expect(L.snapPose({ x: 160, y: 140, rot: 0 })).toMatchObject(L.COVER.c1);
    expect(L.snapPose({ x: 200, y: 140, rot: 0 }).x).toBe(200);
    expect(L.turnOf(-15)).toBe(345);
    expect(L.turnOf(720)).toBe(0);
  });
});

describe('« Agrandir »: the tiles', () => {
  it('k = 2 → 4 copies, k = 3 → 9, k = 1,5 → 9 quarters; their areas make k² × ABC', () => {
    const s = [4, 6, 5];
    const area = L.areaOf(s);
    const tri = (pts) =>
      Math.abs((pts[1].x - pts[0].x) * (pts[2].y - pts[0].y) - (pts[2].x - pts[0].x) * (pts[1].y - pts[0].y)) / 2;
    expect(L.tilesOf(s, 2).count).toBe(4);
    expect(L.tilesOf(s, 3).count).toBe(9);
    expect(L.tilesOf(s, 1).count).toBe(1);
    expect(L.tilesOf(s, 1.5)).toMatchObject({ count: 9, quarter: true });
    expect(L.tilesOf(s, 0.5)).toMatchObject({ count: 1, quarter: true });
    for (const k of L.SCALE_KS) {
      const T = L.tilesOf(s, k);
      expect(T.tiles.length).toBe(T.count);
      close(
        T.tiles.reduce((t, x) => t + tri(x.pts), 0),
        k * k * area,
      );
    }
  });
});

describe('« Deux angles »', () => {
  it('two angles and a side make the triangle; the third angle follows', () => {
    const T = L.fromAngles(40, 60, 5);
    close(T.ang[2], 80);
    const got = L.anglesOf(T.s);
    got.forEach((a, i) => close(a, T.ang[i]));
    expect(L.sameAngles([40, 60, 80], [80, 40, 60])).toBe(true);
    expect(L.sameAngles([40, 60, 80], [40, 61, 79])).toBe(false);
    expect(L.laidAngles([40, 60, 80], [60, 80, 40])).toEqual([40, 60]);
    expect(L.angleRange(100)).toEqual([10, 70]);
  });
  it('each situation opens on two triangles with the same angles', () => {
    for (const s of L.SITUATIONS) {
      const t = L.twoStart(s);
      expect(t.a1 + t.b1).toBeLessThanOrEqual(170);
      expect(L.sameAngles(L.fromAngles(t.a1, t.b1, 5).ang, L.fromAngles(t.a2, t.b2, t.base2).ang)).toBe(true);
    }
  });
});

describe('« Détective »', () => {
  it('ranked, the sides of a similar pair are proportional; in the order given, maybe not', () => {
    const s = L.SITUATIONS.find((x) => x.id === 'plane');
    const { a, b } = L.detStart(s, false);
    expect(L.detective(a, b, s.f, true).prop).toBe(true);
    expect(L.detective(a, b, s.f, false).prop).toBe(false);
    const tw = L.detStart(s, true);
    expect(L.detective(tw.a, tw.b, s.f, true).prop).toBe(false);
    const D = L.detective([4, 6, 8], [2, 1, 1.5], 100000, true);
    expect(D.prop).toBe(true);
    close(D.pairs[0].q, 25000);
    expect(L.detTex(D, 100000)).toBe(
      '\\dfrac{100\\,000}{4} = \\dfrac{150\\,000}{6} = \\dfrac{200\\,000}{8} = 25\\,000',
    );
    expect(L.detective([1, 1, 5], [2, 2, 10], 1, true).triA).toBe(false);
  });
  it('a notch is a tenth of the number’s order of size', () => {
    expect(L.nudge(6, 1)).toBe(6.1);
    expect(L.nudge(219, -1)).toBe(210);
    expect(L.nudge(0.75, 1)).toBe(0.76);
    expect(L.nudge(Math.sqrt(13), 1)).toBe(3.7);
    expect(L.nudge(0.01, -1)).toBe(0.01);
  });
});

describe('« Homologues »: the links', () => {
  it('a vertex is linked once; ranked links join equal angles; the sides they face are homologous', () => {
    expect(L.addLink([[0, 1]], 0, 2)).toEqual([[0, 2]]);
    expect(L.addLink([[0, 1]], 2, 1)).toEqual([[2, 1]]);
    expect(L.addLink([[2, 1]], 0, 0)).toEqual([
      [0, 0],
      [2, 1],
    ]);
    for (const s of L.SITUATIONS) {
      const P = L.pairOf(s);
      const rows = L.rankLinks(P).map((l) => L.rowOf(P, l));
      expect(
        rows.every((r) => r.eqAngle),
        s.id,
      ).toBe(true);
      rows.forEach((r) => close(r.q, s.k));
      expect(L.firstLinks(P)).toHaveLength(1);
    }
    const map = L.pairOf(L.SITUATIONS.find((x) => x.id === 'map'));
    expect(L.linksKey(map, L.rankLinks(map))).toBe('A:E|B:F|C:D');
    expect(L.chainTex(map)).toBe('\\dfrac{EF}{AB} = \\dfrac{DF}{BC} = \\dfrac{DE}{AC} = 25\\,000');
  });
});

describe('the atelier drawn', () => {
  it('opens alive on « À moi »: the formula on top, the two triangles, the bars, the wall', () => {
    const html = draw(null);
    expect(html).toContain('data-lab-tool="similar-atelier"');
    expect(html).toContain('data-lab-situation="free"');
    expect(html).toContain('data-lab-view="cover"');
    expect(html).toContain('data-lab-prop="yes"');
    expect(html).toContain('data-lab-covered="no"');
    expect(html).toContain('data-lab-r="2"');
    expect(html).toContain('data-lab-links="A:D"');
    for (const s of L.SITUATIONS) expect(html).toContain(`data-lab-situation="${s.id}"`);
    for (const v of ['cover', 'scale', 'pair', 'two', 'detect']) expect(html).toContain(`data-lab-tab="${v}"`);
    for (const h of ['data-lab-drag="t2"', 'data-lab-drag="turn"', 'data-lab-drag="size"', 'data-lab-go="place"'])
      expect(html).toContain(h);
    for (const b of ['left', 'right', 'up', 'down', 'turn-', 'turn+', 'flip', 'bigger', 'smaller'])
      expect(html).toContain(`data-lab-btn="${b}"`);
    expect(html).toContain('data-lab-bars="cover"');
    expect(html).toContain('data-lab-free');
    expect(html).toContain('data-lab-twin="copy"');
    expect(html).not.toMatch(/\$[^<]*\$/);
  });
  it('the copy laid on ABC covers it', () => {
    const html = draw({ pose: { x: 150, y: 135, rot: 0, flip: false, r: 1.5 } });
    expect(html).toContain('data-lab-covered="yes"');
    expect(html).toContain('data-lab-cover-done');
    expect(html).toContain('recouvre exactement');
  });
  it('each situation, in each view, with the copy and the twin', () => {
    for (const s of L.SITUATIONS)
      for (const view of ['cover', 'scale', 'pair', 'two', 'detect'])
        for (const twin of [false, true]) {
          const html = draw({ sit: s.id, view, twin, ...freshOf(s, twin) });
          expect(html, `${s.id} ${view}`).toContain(`data-lab-view="${view}"`);
          expect(html, `${s.id} ${view}`).not.toMatch(/\$[^<]*\$|NaN|undefined/);
          if (s.bench) expect(html).toContain('data-lab-bench');
        }
  });
  it('« Agrandir », « Homologues », « Deux angles », « Détective » read their state', () => {
    const scale = draw({ view: 'scale', ks: 3 });
    expect(scale).toContain('data-lab-tiles="9"');
    expect(scale).toContain('data-lab-chip="k:3"');
    expect(scale).toContain('data-lab-count="9"');
    const pair = draw({
      view: 'pair',
      links: [
        [0, 0],
        [1, 1],
        [2, 2],
      ],
    });
    expect(pair).toContain('data-lab-links="A:D|B:E|C:F"');
    expect(pair).toContain('data-lab-row="A:D"');
    expect(pair).toContain('data-lab-go="rank"');
    expect(pair).toContain('data-lab-link="E"');
    expect(pair).toContain('c’est le coefficient');
    const two = draw({ view: 'two', two: { a1: 40, b1: 60, a2: 60, b2: 80, base2: 7, laid: true } });
    expect(two).toContain('data-lab-two="40,60;60,80"');
    expect(two).toContain('data-lab-two-same="yes"');
    expect(two).toContain('data-lab-laid="covers"');
    expect(two).toContain('data-lab-step="A1+"');
    const off = draw({ view: 'two', two: { a1: 40, b1: 60, a2: 50, b2: 80, base2: 7, laid: true } });
    expect(off).toContain('data-lab-laid="misses"');
    const det = draw({ view: 'detect', det: { a: [4, 6, 5], b: [9, 7.5, 6], ranked: false } });
    expect(det).toContain('data-lab-det-order="given"');
    expect(det).toContain('data-lab-det-prop="no"');
    expect(det).toContain('data-lab-step="b0+"');
    expect(draw({ view: 'detect', det: { a: [4, 6, 5], b: [9, 7.5, 6], ranked: true } })).toContain(
      'data-lab-det-prop="yes"',
    );
  });
});

/** The state a situation opens with (what picking its card sets). */
function freshOf(s, twin) {
  const P = L.pairOf(s, twin);
  return {
    pose: L.startPose(s),
    links: L.firstLinks(P),
    two: { ...L.twoStart(s), laid: true },
    det: { ...L.detStart(s, twin), ranked: true },
    x: s.bench?.x0 ?? null,
  };
}
