// The story of « Le robot traceur »: playable by kit2d, its numbers re-computed by a turtle of its own (a pen walked
// with plain sines and cosines — not the kit's), its windows in order, its words born in the right window, its numbers
// apart from the chapter's other stories and from the bank, its voice clean.
import { describe, expect, it } from 'vitest';
import { collisions, readBank, storiesOf } from '../../../../../../common/gameworld/kit/authoring/test/bank';
import { holesOf } from '../../../../../../common/gameworld/kit2d/copy';
import { storyErrors } from '../../../../../../common/gameworld/kit2d/world2d';
import { COUR_SET, CITY_SET, HOOK, K, PISTE_SET, STORY } from './story';
import { spoken } from './voice';

const ID = 'programmer-des-blocs-personnalises';
const place = (id) => STORY.places.find((p) => p.id === id);
const right = (list) => list.filter((c) => c.right).map((c) => c.text);
const near = (a, b, e = 1e-6) => Math.abs(a - b) < e;
const r3 = (x) => Math.round(x * 1000) / 1000 + 0;

// ── an oracle of its own: a pen in metres, heading in degrees (0 east, left adds), y up ──
const pen = (x = 0, y = 0, h = 0) => ({ x, y, h, down: false, painted: 0, lines: [] });
const go = (p, d) => {
  const a = (p.h * Math.PI) / 180;
  const nx = p.x + d * Math.cos(a);
  const ny = p.y + d * Math.sin(a);
  if (p.down) {
    p.painted += Math.abs(d);
    p.lines.push([p.x, p.y, nx, ny]);
  }
  p.x = nx;
  p.y = ny;
};
const left = (p, a) => {
  p.h = (((p.h + a) % 360) + 360) % 360;
};
/** A tiny language of its own: 'D' down, 'U' up, ['F', d], ['L', a], ['R', a], ['N', n, [...]] repeat. */
const exec = (p, prog) => {
  for (const b of prog) {
    if (b === 'D') p.down = true;
    else if (b === 'U') p.down = false;
    else if (b[0] === 'F') go(p, b[1]);
    else if (b[0] === 'L') left(p, b[1]);
    else if (b[0] === 'R') left(p, -b[1]);
    else if (b[0] === 'N') for (let i = 0; i < b[1]; i += 1) exec(p, b[2]);
  }
  return p;
};
const square = (s, up = true) => [
  'D',
  [
    'N',
    4,
    [
      ['F', s],
      ['R', 90],
    ],
  ],
  ...(up ? ['U'] : []),
];
const tooth = (c, a = 120) => [
  'D',
  [
    'N',
    3,
    [
      ['F', c],
      ['L', a],
    ],
  ],
  'U',
];

describe('the story', () => {
  it('holds everything a kit2d world needs', () => {
    expect(storyErrors(STORY)).toEqual([]);
  });
  it('three places, three windows in the order of the pack’s coach', () => {
    expect(STORY.places.map((p) => p.id)).toEqual(['city', 'cour', 'piste']);
    expect(STORY.places.map((p) => p.module)).toEqual([1, 2, 3]);
    expect(Object.keys(STORY.windows)).toEqual([K.decoupe, K.bloc, K.boucle]);
    expect(STORY.places.map((p) => p.key)).toEqual([K.decoupe, K.bloc, K.boucle]);
    for (const p of STORY.places) expect(p.name.length, p.name).toBeLessThanOrEqual(20);
  });
  it('the opening question: a crenel of 0,35 m paints 1,4 m and moves 0,7 m; 13 motifs, 18,2 m', () => {
    const crenel = [
      'D',
      ['F', HOOK.c],
      ['L', 90],
      ['F', HOOK.c],
      ['R', 90],
      ['F', HOOK.c],
      ['R', 90],
      ['F', HOOK.c],
      ['L', 90],
      'U',
    ];
    const one = exec(pen(), crenel);
    expect(r3(one.painted)).toBe(1.4);
    expect(r3(one.x)).toBe(0.7);
    expect(r3(one.y)).toBe(0);
    let n = 0;
    const p = pen();
    while (p.x < HOOK.border - 1e-9) {
      exec(p, crenel);
      n += 1;
    }
    expect(n).toBe(13);
    expect(r3(p.x)).toBe(HOOK.border);
    expect(r3(p.painted)).toBe(18.2);
    expect(STORY.hook.right).toBe('dixhuit');
    expect(STORY.hook.answers.map(([, t]) => t)).toEqual(['18,2 m', '9,1 m', '1,4 m']);
    expect(holesOf(STORY.hook.problem)).toEqual(['1,4', '0,7', '13', '18,2']);
  });
  it('the city-stade: the zones, the ways, the centre line, the totals; Léon, Victor, the long pitch', () => {
    const S = place('city').set;
    const [a, b] = S.zone;
    const zone = (t = 'L', x = a, y = b) => ['D', ['F', x], [t, 90], ['F', y], [t, 90], ['F', x], 'U'];
    const wayA = (l) => [
      ['R', 90],
      ['F', 4],
      ['R', 90],
      ['F', l],
      ['R', 90],
    ];
    const wayB = (l) => [
      ['L', 90],
      ['F', l],
      ['L', 90],
      ['F', 9.5],
      ['L', 90],
    ];
    const ribbon = (l) => [...zone(), ...wayA(l), 'D', ['F', S.centre], 'U', ...wayB(l), ...zone()];
    const flat = ribbon(14.5);
    expect(flat).toHaveLength(27);
    const p = exec(pen(0, 4), flat);
    expect(r3(p.painted)).toBe(S.painted);
    expect([r3(p.x), r3(p.y), p.h]).toEqual([S.pitch.L, 4, 0]);
    // the zone stands on the end line, the ways roll stylo up: 4 + 14,5 and 14,5 + 9,5
    expect(r3(exec(pen(), zone()).painted)).toBe(12.5);
    expect([4 + 14.5, 14.5 + 9.5]).toEqual(S.ways);
    expect(r3(S.ways[0] + S.ways[1])).toBe(S.rolled);
    expect(S.centre).toBe(S.pitch.D);
    // Léon every 6: his piece 19–24, run alone from where the robot is (stylo up), paints two sides of a zone
    const before = exec(pen(0, 4), flat.slice(0, S.leon.piece[0] - 1));
    const alone = exec({ ...pen(before.x, before.y, before.h) }, flat.slice(S.leon.piece[0] - 1, S.leon.piece[1]));
    expect(r3(alone.painted)).toBe(S.leon.paints);
    expect(alone.lines).toHaveLength(2);
    expect(r3(exec(pen(), zone('L', b, a)).painted)).toBe(S.victor);
    // the long pitch: the ways at 17, the robot at the end, the paint the same
    const long = exec(pen(0, 4), ribbon(S.long.way));
    expect([r3(long.x), r3(long.y)]).toEqual([S.long.L, 4]);
    expect(r3(long.painted)).toBe(S.painted);
    expect(S.long.way * 2).toBe(S.long.L);
    // the predictions: distinct pieces, counted by their JSON
    const u = ['D', ['F', 2], ['L', 90], ['F', 1], ['L', 90], ['F', 2], 'U'];
    const hop = [
      ['R', 90],
      ['F', 1],
      ['R', 90],
    ];
    const sq = ['D', ['F', 1.2], ['L', 90], ['F', 1.2], ['L', 90], ['F', 1.2], ['L', 90], ['F', 1.2], 'U'];
    const step = [
      ['L', 90],
      ['F', 3.2],
    ];
    const line9 = ['D', ['F', 9], 'U', ['L', 180]];
    const back = [['F', 3]];
    const stroke = [['R', 90], 'D', ['F', 1], 'U', ['R', 180], ['F', 1], ['R', 90]];
    const ribbons = [
      [u, hop, u, hop, u],
      [sq, step, sq, step, ['D', ['F', 6.6], 'U']],
      [line9, back, stroke, back, stroke],
    ];
    expect(ribbons.map((parts) => new Set(parts.map((x) => JSON.stringify(x))).size)).toEqual(S.predict);
    expect(ribbons.map((parts) => parts.flat().length)).toEqual([27, 25, 20]);
    // the copy: zones 4 m wide and 2,5 m deep, a centre line of 10,5
    const north = 2.5 + 4 + 2.5;
    expect(north).toBe(9);
    expect(north * 2 + CITY_SET.copy.centre).toBe(28.5);
    expect(holesOf(S.copy)).toEqual(['zone', 'ligne', 'zone', '4', '9', '28,5']);
  });
  it('the courtyard: a case of 0,6, the marelle, the target, the predictions, the slabs, the plots, Victor', () => {
    const S = place('cour').set;
    expect(r3(exec(pen(0, 0, 90), square(S.side)).painted)).toBe(2.4);
    expect(r3(S.calls * 2.4)).toBe(S.marelle.painted);
    expect(r3(6 * S.side)).toBe(S.marelle.h);
    expect(2 * S.side).toBe(S.marelle.w);
    const cible = exec(
      pen(0, 0, 90),
      S.cible.flatMap((s) => square(s)),
    );
    expect(r3(cible.painted)).toBe(15.6);
    expect([r3(cible.x), r3(cible.y), cible.h]).toEqual([0, 0, 90]);
    expect(
      S.predict.map((c) =>
        r3(
          exec(
            pen(0, 0, 90),
            c.flatMap((s) => square(s)),
          ).painted,
        ),
      ),
    ).toEqual([8.8, 8.4, 7]);
    expect(S.slabs.map((n) => r3(n * S.slab))).toEqual([0.8, 1.6, 2.4]);
    // Romane's plots: the stylo left down, the move paints 1,1 m, 0,4 of it on the plot's own side
    const plots = exec(pen(0, 0, 90), [
      ...square(S.plot.side, false),
      ['F', S.plot.move],
      ...square(S.plot.side, false),
    ]);
    expect(r3(plots.painted)).toBe(r3(2 * 4 * S.plot.side + S.plot.move));
    expect(r3(S.plot.move - S.plot.side)).toBe(S.plot.stray);
    // Victor: 4 × [0,6 ; turn 1,6°]
    const v = exec(pen(0, 0, 90), [
      'D',
      [
        'N',
        4,
        [
          ['F', S.victor.side],
          ['R', S.victor.call],
        ],
      ],
      'U',
    ]);
    expect(r3(v.painted)).toBe(2.4);
    expect(r3(90 - v.h)).toBe(6.4);
    expect(Math.hypot(v.x, v.y)).toBeGreaterThan(2.39);
    // the copy: carré (1,5) ; avancer de 1,5 ; carré (1,5)
    const c = exec(pen(0, 0, 90), [
      ...square(COUR_SET.copy.side),
      ['F', COUR_SET.copy.move],
      ...square(COUR_SET.copy.side),
    ]);
    expect(r3(exec(pen(), square(COUR_SET.copy.side)).painted)).toBe(6);
    expect(r3(c.painted)).toBe(12);
    expect(r3(c.y)).toBe(1.5);
    expect(holesOf(S.copy)).toEqual(['6', '12', '1,5', '2,2']);
  });
  it('the bike path: the teeth, the crossings, the rosace, the predictions, the reverse, Inès', () => {
    const S = place('piste').set;
    const step = r3(S.tooth + S.gap);
    const fill = (L, a) => {
      const p = pen();
      let n = 0;
      while (p.x < L - 1e-9) {
        exec(p, [...tooth(S.tooth), ['F', a]]);
        n += 1;
      }
      return near(p.x, L) ? { n, painted: r3(p.painted) } : null;
    };
    expect(fill(S.crossings[0], step)).toEqual({ n: 7, painted: 10.5 });
    expect(fill(S.crossings[1], step)?.n).toBe(9);
    expect(r3(exec(pen(), tooth(S.tooth)).lines[1][3])).toBe(0.433);
    const ros = exec(pen(), [['N', S.rosace.n, [...tooth(S.rosace.c), ['L', 60]]]]);
    expect(r3(ros.painted)).toBe(21.6);
    expect([r3(ros.x), r3(ros.y), ros.h]).toEqual([0, 0, 0]);
    expect(exec(pen(), [['N', 6, [...tooth(S.rosace.c), ['L', 50]]]]).h).toBe(300);
    const teeth = (L, c, g) => {
      let n = 0;
      let x = 0;
      while (x < L - 1e-9) {
        x += c + g;
        n += 1;
      }
      return near(x, L) ? n : null;
    };
    expect(S.predict.map((c) => teeth(c.L, c.c, c.g))).toEqual([4, 11, 10]);
    expect(r3(S.reverse.L / S.reverse.n)).toBe(0.7);
    expect(r3(5.95 / 0.5)).toBe(11.9);
    const ines = exec(pen(), tooth(S.tooth, 60));
    expect([r3(ines.x), r3(ines.y)]).toEqual([0.5, 0.866]);
    expect(r3(Math.hypot(ines.x, ines.y))).toBe(1);
    const out = exec(pen(), [
      ['N', 7, tooth(S.tooth)],
      ['F', step],
    ]);
    expect(r3(out.x)).toBe(0.85);
    expect(r3(PISTE_SET.copy.c + PISTE_SET.copy.g)).toBe(0.65);
    expect(teeth(PISTE_SET.copy.L, PISTE_SET.copy.c, PISTE_SET.copy.g)).toBe(7);
    expect(r3(7 * 3 * PISTE_SET.copy.c)).toBe(10.5);
    expect(holesOf(S.copy)).toEqual(['0,65', '7', '10,5']);
  });
  it('the last round and the check-up are right', () => {
    const hex = exec(pen(), [
      'D',
      [
        'N',
        6,
        [
          ['F', 85],
          ['L', 60],
        ],
      ],
    ]);
    expect([r3(hex.x), r3(hex.y), hex.h]).toEqual([0, 0, 0]);
    expect(r3(exec(pen(), square(2.3)).painted)).toBe(9.2);
    expect(r3(7 * 0.9)).toBe(6.3);
    expect(STORY.rush.sort.map((n) => right(n.choices)[0])).toEqual([
      'une frise',
      'une rosace',
      'une rosace',
      'une frise',
    ]);
    expect(8 * 45).toBe(360);
    expect(10 * 36).toBe(360);
    const sq = exec(pen(), [
      'D',
      [
        'N',
        4,
        [
          ['F', 30],
          ['R', 90],
        ],
      ],
    ]);
    expect([r3(sq.x), r3(sq.y), r3(sq.painted)]).toEqual([0, 0, 120]);
    expect(r3(7.2 / 0.9)).toBe(8);
    expect(r3(4 * 1.7)).toBe(6.8);
    expect(r3(1.7 * 1.7)).toBe(2.89);
    expect(35 + 12 + 12).toBe(59);
    expect(Object.values(STORY.windows).map((x) => x.lab.kind)).toEqual(['decoupe', 'atelier', 'frise']);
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
          for (const c of v.filter((x) => !x.right)) expect(c.why, `${p.id}.${k}`).toBeTruthy();
        }
  });
  it('every formula of the story is KaTeX: no bare calculation outside the dollars', () => {
    const texts = [];
    const walk = (v, k) => {
      if (typeof v === 'string' && k !== 'formula') texts.push(v);
      else if (v && typeof v === 'object') Object.entries(v).forEach(([kk, x]) => walk(x, kk));
    };
    walk({ ...STORY, voice: null });
    const t = STORY.talk;
    texts.push(t.piste.angleLess(50), t.piste.angleMore(65), t.city.piece({ from: 1, to: 7 }, 12.5));
    for (const s of texts) {
      const plain = s.split(/\$[^$]*\$/).join(' ');
      expect(plain, s).not.toMatch(/\d\s*[=×÷]\s*\d|\\[a-z]+/);
      expect(s.split('$').length % 2, s).toBe(1);
    }
    expect(t.piste.angleLess(50)).toContain('$6 \\times 50^\\circ = 300^\\circ$');
  });
  it('never the word « faux »', () => {
    expect(/\bfaux\b|\bfausse\b/i.test(JSON.stringify({ ...STORY, voice: null }))).toBe(false);
  });
  it('the words are born in their window: none of a later window is used before it', () => {
    const of = (id) => [
      ...Object.values(STORY.talk[id]).filter((x) => typeof x === 'string'),
      JSON.stringify(place(id).set),
    ];
    const using = (texts, words) => words.filter((w) => texts.some((s) => s.toLowerCase().includes(w)));
    expect(using(of('city'), ['bloc personnalisé', 'entrée', 'définir', 'motif', 'frise', 'rosace'])).toEqual([]);
    expect(using(of('cour'), ['motif', 'frise', 'rosace'])).toEqual([]);
  });
});

describe('its numbers stand apart', () => {
  const stories = storiesOf({ exceptId: ID });
  const bank = readBank(ID);
  // the rule D12: a pair of numbers of the world (one ≥ 10, or a decimal) must not stand on one line of another story
  // or of the bank
  it('no pair of the world stands on one line of another story or of the bank', () => {
    const C = CITY_SET;
    const O = COUR_SET;
    const P = PISTE_SET;
    const pairs = [
      [HOOK.border, HOOK.c],
      [HOOK.border, 18.2],
      [13, 18.2],
      [C.pitch.L, C.pitch.D],
      [C.zone[0], C.zone[1]],
      [C.painted, C.rolled],
      [C.long.L, C.long.way],
      [C.victor, 5.5],
      [C.copy.centre, 28.5],
      [O.side, 2.4],
      [O.marelle.painted, O.marelle.h],
      [O.cible[0], O.cible[2]],
      [15.6, 1.9],
      [8.8, 0.9],
      [8.4, 0.7],
      [O.plot.move, O.plot.side],
      [O.victor.call, 6.4],
      [O.copy.other, 1.5],
      [P.crossings[0], 0.85],
      [P.crossings[1], 0.85],
      [P.rosace.c, 21.6],
      [P.reverse.L, 0.7],
      [P.copy.L, 0.65],
      [P.copy.L, 10.5],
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
      expect(l.say, id).not.toMatch(/[$\\{}=<>+×÷−€&_;²^/☐]|TODO|undefined|\d-\d|\d–\d|\bMme\b|\bM\. /);
      expect(l.screen, id).toBeTruthy();
      expect(l.screen.length, id).toBeLessThanOrEqual(400);
    }
  });
  it('a block, a call, an angle and a length are read the way they are said', () => {
    expect(spoken('avancer de 3,5 m')).toBe('avancer de 3,5 mètres');
    expect(spoken('un carré de 0,6 m')).toBe('un carré de 0,6 mètre');
    expect(spoken('carré (1,5) peint $4 \\times 1{,}5 = 6$ m.')).toBe(
      'carré de 1,5 peint 4 fois 1,5 est égal à 6 mètres.',
    );
    expect(spoken('tourner à gauche de 90°')).toBe('tourner à gauche de 90 degrés');
    expect(spoken('$6 \\times 60^\\circ = 360^\\circ$')).toBe('6 fois 60 degrés est égal à 360 degrés');
    expect(spoken('Son morceau 19–24.')).toBe('Son morceau 19 à 24.');
    expect(spoken('Mme Ferrand et M. Garnier')).toBe('Madame Ferrand et Monsieur Garnier');
    // a unit letter is never read inside a word, nor « min » as metres
    expect(spoken('5 min, une marelle, 2 mois')).toBe('5 min, une marelle, 2 mois');
    expect(spoken('12 m²')).toBe('12 mètres carrés');
  });
});
