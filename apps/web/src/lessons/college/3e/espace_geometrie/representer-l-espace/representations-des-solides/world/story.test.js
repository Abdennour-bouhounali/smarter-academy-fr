// The story of « La maquette du parc »: playable by kit2d, its numbers re-computed by an oracle of its own (builds
// counted by brute force, a cube rolled along a net, the cavalier rule by hand), its windows in order, its numbers apart
// from the chapter's other stories and from the bank, its voice clean.
import { describe, expect, it } from 'vitest';
import { collisions, readBank, storiesOf } from '../../../../../../common/gameworld/kit/authoring/test/bank';
import { holesOf } from '../../../../../../common/gameworld/kit2d/copy';
import { storyErrors } from '../../../../../../common/gameworld/kit2d/world2d';
import {
  abriSolid,
  bumps,
  closes,
  folded,
  hiddenParts,
  pave,
  pyrNet,
  pyrSolid,
  PYR_FOLD,
  allAt,
} from '../../../../../../common/gameworld/parkModel/field';
import { AFFICHE_SET, BLOCS_SET, HOOK, PATRONS_SET, SCALE, STORY } from './story';
import { spoken } from './voice';

const ID = 'representations-des-solides';
const place = (id) => STORY.places.find((p) => p.id === id);
const right = (list) => list.filter((c) => c.right).map((c) => c.text);

// ── an oracle of its own ──
/** Every build on the cells of a top view, each column from 1 to 4: the ones whose face view is `face`. */
const buildsByHand = (face, top) => {
  const cells = [];
  top.forEach((row, r) => row.forEach((on, c) => on && cells.push([r, c])));
  const out = [];
  const n = 4 ** cells.length;
  for (let code = 0; code < n; code += 1) {
    let x = code;
    const h = cells.map(() => {
      const d = (x % 4) + 1;
      x = Math.floor(x / 4);
      return d;
    });
    const seen = face.map((_, c) => Math.max(0, ...cells.map(([, cc], i) => (cc === c ? h[i] : 0))));
    if (seen.every((v, c) => v === face[c])) out.push(h.reduce((a, b) => a + b, 0));
  }
  return out;
};
/** The left view by hand: standing on the left, the back row is on his left, the front row on his right. */
const leftByHand = (rows) => {
  const out = [];
  for (let r = rows.length - 1; r >= 0; r -= 1) out.push(Math.max(...rows[r]));
  return out;
};
/** A cube ROLLED along a net of squares: a net of the cube iff its six squares touch six different faces. */
const rollsShut = (cells) => {
  const mul = (A, B) => A.map((row, i) => B[0].map((_, j) => row.reduce((s, _x, k) => s + A[i][k] * B[k][j], 0)));
  const ROLL = {
    '1,0': [
      [0, 1, 0],
      [-1, 0, 0],
      [0, 0, 1],
    ],
    '-1,0': [
      [0, -1, 0],
      [1, 0, 0],
      [0, 0, 1],
    ],
    '0,1': [
      [1, 0, 0],
      [0, 0, -1],
      [0, 1, 0],
    ],
    '0,-1': [
      [1, 0, 0],
      [0, 0, 1],
      [0, -1, 0],
    ],
  };
  const key = (c) => c.join(',');
  const R = new Map([
    [
      key(cells[0]),
      [
        [1, 0, 0],
        [0, 1, 0],
        [0, 0, 1],
      ],
    ],
  ]);
  const queue = [cells[0]];
  while (queue.length) {
    const c = queue.shift();
    for (const d of Object.keys(ROLL)) {
      const [dx, dz] = d.split(',').map(Number);
      const n = [c[0] + dx, c[1] + dz];
      if (!cells.some((x) => key(x) === key(n)) || R.has(key(n))) continue;
      R.set(key(n), mul(ROLL[d], R.get(key(c))));
      queue.push(n);
    }
  }
  // the face on the ground: the cube's own direction sent to (0 ; −1 ; 0), a row of R read backwards
  const down = [...R.values()].map((M) => [0, 1, 2].map((i) => -M[1][i]).join(','));
  return new Set(down).size === 6 && down.length === 6;
};

describe('the story', () => {
  it('holds everything a kit2d world needs', () => {
    expect(storyErrors(STORY)).toEqual([]);
  });
  it('three places, three windows in the order of the pack’s coach', () => {
    expect(STORY.places.map((p) => p.id)).toEqual(['blocs', 'patrons', 'affiche']);
    expect(STORY.places.map((p) => p.module)).toEqual([1, 2, 3]);
    expect(Object.keys(STORY.windows)).toEqual(['vues', 'patron', 'cavaliere']);
    expect(STORY.places.map((p) => p.key)).toEqual(['vues', 'patron', 'cavaliere']);
    for (const p of STORY.places) expect(p.name.length, p.name).toBeLessThanOrEqual(20);
  });
  it('the opening question: a house-shaped face and a rectangle from above is a prism with 7 faces, 4 m → 8 cm → 4 cm', () => {
    // the front view's pentagon: two walls, a floor, two slopes; the prism adds one rectangle per side
    const pentagon = [
      [0, 0],
      [HOOK.w, 0],
      [HOOK.w, HOOK.wall],
      [HOOK.w / 2, HOOK.top],
      [0, HOOK.wall],
    ];
    expect(pentagon.length + 2).toBe(7);
    expect((HOOK.depth * 100) / SCALE).toBe(8);
    expect(((HOOK.depth * 100) / SCALE) * AFFICHE_SET.k).toBe(4);
    expect(STORY.hook.right).toBe('prisme');
    expect(holesOf(STORY.hook.problem)).toEqual(['prisme droit à base pentagonale', '5', '7', '8', '4']);
  });
  it('the blocks: the staircase, the muret (8 to 11 blocks, 15 builds), the left views, the reverse, Arthur', () => {
    const S = place('blocs').set;
    expect(S.stair.face.reduce((a, b) => a + b, 0)).toBe(6);
    const counts = buildsByHand(S.muret.face, S.muret.top);
    expect(counts).toHaveLength(BLOCS_SET.muret.builds);
    expect(Math.min(...counts)).toBe(S.muret.least);
    expect(Math.max(...counts)).toBe(S.muret.most);
    // Noham's muret is one of them, with the most blocks
    const noham = S.muret.noham;
    expect(noham[0].map((_, c) => Math.max(noham[0][c], noham[1][c]))).toEqual(S.muret.face);
    expect(noham.flat().reduce((a, b) => a + b, 0)).toBe(11);
    expect(noham.map((r) => r.map((h) => (h ? 1 : 0)))).toEqual(S.muret.top);
    // the left views: the right one is none of the two wrong drawings, which differ from each other
    for (const c of S.predict) {
      const left = leftByHand(c.rows);
      for (const wv of c.wrong) expect(wv, c.id).not.toEqual(left);
      expect(c.wrong[0]).not.toEqual(c.wrong[1]);
    }
    expect(S.predict.map((c) => leftByHand(c.rows))).toEqual([
      [2, 1],
      [1, 2],
      [1, 3],
      [2, 1],
    ]);
    const rev = S.reverse.rows;
    expect(rev[0].map((_, c) => Math.max(rev[0][c], rev[1][c]))).toEqual([3, 1, 2]);
    const ar = S.arthur.rows;
    expect(ar[0].map((_, c) => Math.max(ar[0][c], ar[1][c]))).toEqual([1, 1, 1]);
    expect(ar.map((r) => r.map((h) => (h ? 1 : 0)))).toEqual(S.muret.top);
    expect(holesOf(S.copy)).toEqual(['8', '11', 'plusieurs']);
    expect(right(S.dire1)).toHaveLength(1);
  });
  it('the nets: the abri 16 × 21 folds at 126,87°, the pyramid at 114,44°, its missing face closes at two places', () => {
    const S = place('patrons').set;
    const { b, s, h, L } = S.abri;
    expect(Math.hypot(b / 2, h)).toBe(s);
    expect(b + 2 * s).toBe(S.flat.w);
    expect(L + 2 * h).toBe(S.flat.l);
    // a roof turns until it leans at the slope's angle: 180° − atan(4 / 3)
    expect(Math.round((180 - (Math.atan2(h, b / 2) * 180) / Math.PI) * 100) / 100).toBe(126.87);
    const { c, h: ph, a } = S.pyr;
    expect(Math.hypot(c / 2, ph)).toBe(a);
    expect(Math.round(Math.hypot(a, c / 2) * 10) / 10).toBe(13.1);
    expect(Math.round(PYR_FOLD.lat * 100) / 100).toBe(
      Math.round((180 - (Math.atan2(ph, c / 2) * 180) / Math.PI) * 100) / 100,
    );
    // the missing west face: on the square's side, on the south triangle's west side, on the north's west side
    const solid = pyrSolid();
    const shut = (sides, hung) => {
      const net = pyrNet(sides, hung);
      const ang = allAt(net, PYR_FOLD.lat);
      for (const f of net.faces) if (f.id.startsWith('triH')) ang[f.id] = PYR_FOLD.hung;
      return closes(folded(net, ang), solid);
    };
    expect(shut(['S', 'E', 'N', 'W'])).toBe(true);
    expect(shut(['S', 'E', 'N'], [['S', 1]])).toBe(true);
    expect(shut(['S', 'E', 'N'], [['N', 0]])).toBe(true);
    for (const hg of [
      ['S', 0],
      ['E', 0],
      ['E', 1],
      ['N', 1],
    ])
      expect(shut(['S', 'E', 'N'], [hg]), hg.join()).toBe(false);
    // the tipi and the tunnel
    expect((S.tipi.r / S.tipi.g) * 360).toBe(S.tipi.angle);
    expect(Math.round(2 * Math.PI * S.tunnel.r * 100) / 100).toBe(S.tunnel.round);
    // PRÉVOIR: the cube rolled along each net; the pyramid with a triangle on a taken side bumps
    const cubeCases = S.predict.filter((x) => x.cells);
    expect(cubeCases.map((x) => rollsShut(x.cells))).toEqual([true, false, true]);
    const py = S.predict.find((x) => x.sides);
    const net = pyrNet(py.sides, py.hung);
    const ang = { ...allAt(net, PYR_FOLD.lat), triH0: PYR_FOLD.hung };
    expect(bumps(folded(net, ang)).length).toBeGreaterThan(0);
    // the copy: 5 faces, 3 rectangles, roofs 13 × 5, 16 × 21 fits a sheet 21 × 29,7
    expect(holesOf(S.copy)).toEqual(['5', '3', '13', '5', '21', 'tient']);
    expect(S.flat.w <= S.flat.sheet[0] && S.flat.l <= S.flat.sheet[1]).toBe(true);
  });
  it('the poster: half the depth at 45°, the hidden edges, the abri’s left roof, the apex', () => {
    const S = place('affiche').set;
    const k = S.k;
    const c45 = Math.SQRT1_2;
    expect(S.estrade.d * k).toBe(2);
    // a box drawn to the upper right: the back, bottom and left faces turn their back; 3 edges join two of them
    const hiddenFaces = ['back', 'bottom', 'left'];
    const pairs = hiddenFaces.flatMap((f, i) => hiddenFaces.slice(i + 1).map((g) => [f, g]));
    expect(pairs).toHaveLength(S.estrade.hidden);
    expect(hiddenParts(pave(6, 2, 4)).edges.filter(Boolean)).toHaveLength(3);
    // the abri's left roof: its outward normal (−4 ; 3 ; 0) against the flattened direction gives 0,354 > 0
    const nd = 4 * k * c45 - 3 * k * c45;
    expect(Math.round(nd * 1000) / 1000).toBe(0.354);
    expect(hiddenParts(abriSolid()).edges.filter(Boolean)).toHaveLength(3);
    expect(S.abri.L * k).toBe(S.abri.drawn);
    // the apex (5 ; 12 ; 5) drawn at (6,77 ; 13,77) cm from the front-left corner
    expect(Math.round((5 + 5 * k * c45) * 100) / 100).toBe(6.77);
    expect(Math.round((12 + 5 * k * c45) * 100) / 100).toBe(13.77);
    expect(S.predict.map((m) => m.d * k)).toEqual([1.5, 2, 2.5]);
    expect(S.reverse.drawn / k).toBe(S.reverse.real);
    expect(holesOf(S.copy)).toEqual(['2', '3', 'pointillés', '45']);
  });
  it('the windows’ examples, the tests’ questions and the sort are right', () => {
    // window 1: 8 at least for the muret; window 2: roofs 13 × 5; window 3: 4 × 0,5 = 2
    expect(Math.min(...buildsByHand([2, 3, 1], BLOCS_SET.muret.top))).toBe(8);
    expect(PATRONS_SET.abri.L).toBe(13);
    // the last round: 7 → 3,5; a cone of radius 3 and génératrice 8: 3/8 of 360°
    expect(7 * 0.5).toBe(3.5);
    expect((3 / 8) * 360).toBe(135);
    // the check-up: 12 edges; 3 m at 1/50 is 6 cm; a square pyramid has 5 faces
    expect(pave(1, 1, 1).edges).toHaveLength(12);
    expect((3 * 100) / SCALE).toBe(6);
    expect(pyrSolid().F).toHaveLength(5);
    // the sort: the cross and the T are nets, the strip and the rectangle are not (the cube rolled)
    expect(
      [
        [
          [0, 1],
          [1, 1],
          [2, 1],
          [3, 1],
          [1, 0],
          [1, 2],
        ],
        [
          [0, 0],
          [1, 0],
          [2, 0],
          [1, 1],
          [1, 2],
          [1, 3],
        ],
        [
          [0, 0],
          [1, 0],
          [2, 0],
          [3, 0],
          [1, 1],
          [2, 1],
        ],
        [
          [0, 0],
          [1, 0],
          [2, 0],
          [0, 1],
          [1, 1],
          [2, 1],
        ],
      ].map(rollsShut),
    ).toEqual([true, true, false, false]);
    expect(STORY.rush.sort.map((n) => right(n.choices)[0])).toEqual([
      'un patron du cube',
      'un patron du cube',
      'pas un patron',
      'pas un patron',
    ]);
    for (const w of Object.values(STORY.windows)) expect(['vues', 'patron', 'cavaliere']).toContain(w.lab.kind);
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
        if (Array.isArray(v) && v[0]?.text)
          expect(
            v.filter((c) => c.right),
            `${p.id}.${k}`,
          ).toHaveLength(1);
  });
  it('every formula of the story is KaTeX: no bare calculation outside the dollars', () => {
    const texts = [];
    const walk = (v) => {
      if (typeof v === 'string') texts.push(v);
      else if (typeof v === 'function') texts.push(String(v(2, 3)));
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
    expect(/(?<!\p{L})(faux|fausse)(?!\p{L})/iu.test(JSON.stringify({ ...STORY, voice: null }))).toBe(false);
  });
});

describe('its numbers stand apart', () => {
  const stories = storiesOf({ exceptId: ID });
  const bank = readBank(ID);
  it('compares with the chapter’s other stories only', () => {
    for (const s of stories) expect(s.file).toMatch(/representer-l-espace\//);
  });
  // the rule D12: a pair of numbers both ≥ 10 of the world must not stand on one line of another story or of the bank
  it('no pair of the world (both numbers ≥ 10) stands on one line of another story or of the bank', () => {
    const P = PATRONS_SET;
    const pairs = [
      [P.abri.L, P.flat.l],
      [P.flat.w, P.flat.l],
      [P.abri.L, 21],
      [P.pyr.c, P.pyr.h],
      [P.pyr.c, P.pyr.a],
      [P.pyr.h, P.pyr.a],
      [P.tipi.angle, 360],
      [BLOCS_SET.muret.most, BLOCS_SET.muret.builds],
      [P.abri.L, P.pyr.c],
      [AFFICHE_SET.pyr.c, AFFICHE_SET.pyr.h],
      [21, 29.7],
      [135, 360],
    ].filter((p) => p.every((n) => Math.abs(n) >= 10));
    expect(pairs.length).toBeGreaterThanOrEqual(10);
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
      expect(l.say, id).not.toMatch(/[$\\{}=<>+×÷−€&_;²^/]|TODO|undefined|\d-\d|(?<!\p{L})Mme(?!\p{L})/u);
      expect(l.screen, id).toBeTruthy();
    }
  });
  it('a scale, a coefficient, an angle and a triangle 6-5-5 are read the way they are said', () => {
    expect(spoken('une maquette au 1/50')).toBe('une maquette au cinquantième');
    expect(spoken('À l’échelle 1/50, un mur')).toBe('À l’échelle au cinquantième, un mur');
    expect(spoken('$k = 0{,}5$')).toBe('k égale 0,5');
    expect(spoken('à 45°')).toBe('à 45 degrés');
    expect(spoken('un pignon 6-5-5')).toBe('un pignon six, cinq, cinq');
    expect(spoken('13 cm sur 5 cm, 1 cm, 1 m')).toBe('13 centimètres sur 5 centimètres, 1 centimètre, 1 mètre');
    expect(spoken('$4 \\times 0{,}5 = 2$ cm')).toBe('4 fois 0,5 est égal à 2 centimètres');
    expect(spoken('Mme Roussel et M. Caron')).toBe('Madame Roussel et Monsieur Caron');
    // a unit is a unit only after a number, never inside a word (no « \b » after a unit: « mètre » in « centimètres »)
    expect(spoken('Les murets du terrain')).toBe('Les murets du terrain');
    expect(spoken('2 marches')).toBe('2 marches');
    for (const l of Object.values(STORY.voice.lines)) expect(l.say).not.toMatch(/ètres?ètre|degrés?degré/);
  });
});
