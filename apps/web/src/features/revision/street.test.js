import { describe, expect, it } from 'vitest';
import {
  BUBBLE_W,
  SHOP,
  STALL,
  chapterChallenges,
  chapterToRevise,
  dealIntruders,
  ideaStates,
  methodSteps,
  pavement,
  shopKind,
  shuffled,
  stallChallenge,
  stopOfIdea,
  streetLayout,
} from './street';

/** A random source that always gives the same sequence for a seed (tests are not dice). */
const seeded = (seed) => () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
/** A random source that always says the same. */
const fixed = (...values) => {
  let k = 0;
  return () => values[k++ % values.length];
};

describe('« la rue du chapitre » (street.js, REVISION_PAGE.md §5)', () => {
  it('lays out one to six shops inside the stage, side by side, with their windows inside the shop', () => {
    for (let n = 1; n <= 6; n++) {
      const counts = Array.from({ length: n }, (_, k) => 1 + (k % 4));
      const { shops, light } = streetLayout(counts);
      // three lessons or fewer leave the lighthouse its place on the right
      expect(light).toBe(n <= 3);
      expect(shops).toHaveLength(n);
      expect(shops[0].x).toBeGreaterThanOrEqual(30);
      expect(shops.at(-1).x + shops.at(-1).w).toBeLessThanOrEqual(light ? 1060 : 1258 - 30);
      for (let i = 1; i < n; i++) expect(shops[i].x).toBeGreaterThanOrEqual(shops[i - 1].x + shops[i - 1].w + 12);
      shops.forEach((shop, i) => {
        expect(shop.windows).toHaveLength(counts[i]);
        for (const win of shop.windows) {
          expect(win.x).toBeGreaterThanOrEqual(0);
          expect(win.x + win.w).toBeLessThanOrEqual(shop.w);
          // under the awning, above the door and its plate
          expect(win.y).toBeGreaterThanOrEqual(SHOP.pane.top + SHOP.awning);
          expect(win.y + win.h).toBeLessThanOrEqual(SHOP.height - SHOP.door);
          // two lines of 14 px and the formula hold in it
          expect(win.h).toBeGreaterThanOrEqual(60);
        }
      });
    }
    // one window a row, the shop's width; five shops and more are narrow (smaller plates)
    const four = streetLayout([4, 4, 4, 4]).shops[0];
    expect(four.narrow).toBe(false);
    expect(four.windows.every((win) => win.x === 18 && win.w === four.w - 36)).toBe(true);
    expect(streetLayout([4, 4, 4, 4, 4]).shops[0].narrow).toBe(true);
  });

  it('says what a shop is: open, not written yet, hidden from him', () => {
    expect(shopKind({ written: true, open: true, hidden: false })).toBe('open');
    expect(shopKind({ written: false, open: true, hidden: false })).toBe('soon');
    expect(shopKind({ written: true, open: false, hidden: true })).toBe('hidden');
    expect(shopKind({ written: true, open: false, hidden: false })).toBe('soon');
  });

  it('reads HIS trays: « Je sais » when every card of the idea’s stop is known, « À revoir » when one waits there', () => {
    const deck = {
      stops: [
        { cards: [{ id: 's1:0' }, { id: 's1:1' }] },
        { cards: [{ id: 's2:0' }, { id: 's2:1' }] },
        { cards: [{ id: 's3:0' }] },
      ],
    };
    const piles = { known: ['s1:0', 's1:1', 's2:0', 's3:0'], again: ['s2:1'] };
    expect(ideaStates(['i1', 'i2', 'i3'], deck, piles)).toEqual(['k', 'a', 'k']);
    expect(ideaStates(['i1', 'i2', 'i3'], deck, { known: ['s1:0'], again: [] })).toEqual(['u', 'u', 'u']);
    // a deck that does not have one stop per idea says nothing, unless a stop names its idea
    expect(ideaStates(['i1', 'i2'], deck, piles)).toEqual(['u', 'u']);
    const named = { stops: [{ idea: 'i2', cards: [{ id: 'x:0' }] }] };
    expect(ideaStates(['i1', 'i2'], named, { known: ['x:0'], again: [] })).toEqual(['u', 'k']);
    expect(ideaStates(['i1'], null, piles)).toEqual(['u']);
    // « Ses cartes » opens on the idea's stop
    expect(stopOfIdea(['i1', 'i2', 'i3'], deck, 1)).toBe(2);
    expect(stopOfIdea(['i1', 'i2'], named, 1)).toBe(1);
    expect(stopOfIdea(['i1', 'i2'], deck, 0)).toBeNull();
  });

  it('deals one intruder per shop of two ideas or more, from ANOTHER shop, never shown twice, never a formula the shop shows', () => {
    const shops = [
      {
        id: 'A',
        ideas: [
          { id: 'a1', chip: 'f(x) = ax' },
          { id: 'a2', chip: 'a = \\dfrac{y}{x}' },
          { id: 'a3', chip: 'f(0) = 0' },
        ],
      },
      {
        id: 'B',
        ideas: [
          { id: 'b1', chip: 'f(x)=ax' },
          { id: 'b2', chip: 'f(0) = b' },
        ],
      },
      {
        id: 'C',
        ideas: [
          { id: 'c1', chip: 'p\\%' },
          { id: 'c2', chip: '\\times k' },
        ],
      },
      { id: 'D', ideas: [{ id: 'd1', chip: 'x' }] },
    ];
    for (let seed = 1; seed <= 40; seed++) {
      const deal = dealIntruders(shops, seeded(seed));
      expect(Object.keys(deal).sort()).toEqual(['A', 'B', 'C']);
      for (const [host, { from, idea, at }] of Object.entries(deal)) {
        expect(from).not.toBe(host);
        expect(at).toBeLessThan(shops.find((s) => s.id === host).ideas.length);
        // the intruder has left its own shop: its window there shows another intruder
        const home = shops.find((s) => s.id === from);
        expect(deal[from].at).toBe(home.ideas.indexOf(idea));
        // « f(x) = ax » in A and B is the same formula: never an intruder of the other
        expect(idea.id === 'b1' && host === 'A').toBe(false);
        expect(idea.id === 'a1' && host === 'B').toBe(false);
      }
    }
    // one shop of two ideas: no game
    expect(dealIntruders(shops.slice(0, 1).concat(shops.slice(3)))).toEqual({});
  });

  it('cuts a method into its steps at its commas and « puis »; under three steps it is no game', () => {
    expect(methodSteps('Je calcule deux images, je place les deux points, je trace la droite à la règle')).toEqual([
      'Je calcule deux images',
      'Je place les deux points',
      'Je trace la droite à la règle',
    ]);
    expect(methodSteps('je divise, puis je multiplie puis je conclus')).toEqual([
      'Je divise',
      'Je multiplie',
      'Je conclus',
    ]);
    // never cut inside a quotation or a formula
    expect(
      methodSteps('J’écris la liste, puis je justifie : « le dé est équilibré », « les boules sont pareilles »'),
    ).toBeNull();
    expect(methodSteps('Je lis $f(2,5)$, je compare, puis je conclus : « oui, c’est égal »')).toEqual([
      'Je lis $f(2,5)$',
      'Je compare',
      'Je conclus : « oui, c’est égal »',
    ]);
    expect(methodSteps('Je cite l’expression')).toBeNull();
    expect(methodSteps('je calcule, je conclus')).toBeNull();
    // a piece that is not a step he does makes no game
    expect(
      methodSteps('Je barre les facteurs par paires, j’écris ce qui reste, au numérateur ou au dénominateur'),
    ).toBeNull();
    expect(methodSteps('Pour la médiane, je recopie la série, puis je montre la valeur du milieu')).toBeNull();
    expect(methodSteps(undefined)).toBeNull();
  });

  it('deals things in a new order that is never the right one', () => {
    for (const r of [0, 0.2, 0.5, 0.8, 0.999]) {
      const order = shuffled(['a', 'b', 'c', 'd'], fixed(r));
      expect(order.map((o) => o.item).sort()).toEqual(['a', 'b', 'c', 'd']);
      expect(order.every((o, k) => o.index === k)).toBe(false);
    }
    expect(shuffled(['solo'])).toEqual([{ item: 'solo', index: 0 }]);
  });

  it('« Je m’entraîne » opens the chapter he played last, else the first one with a summary', () => {
    const a = { id: 'a' };
    const b = { id: 'b' };
    const c = { id: 'c' };
    expect(
      chapterToRevise([
        { unit: a, summary: true, last: 5 },
        { unit: b, summary: true, last: 9 },
        { unit: c, summary: false, last: 20 },
      ]),
    ).toBe(b);
    expect(
      chapterToRevise([
        { unit: a, summary: false, last: 0 },
        { unit: b, summary: true, last: 0 },
      ]),
    ).toBe(b);
    expect(chapterToRevise([{ unit: a, summary: false, last: 3 }])).toBeNull();
  });
});

describe('« Le défi du chapitre » (the lab on the street)', () => {
  const unit = { id: 'fonctions-lineaires-et-affines', title: 'Fonctions linéaires et affines' };
  const programme = [
    {
      id: '9001-climbing-gym',
      unitCode: 'fonctions-lineaires-et-affines',
      title: 'La salle d’escalade',
      status: 'solved',
    },
    { id: '9002-other', unitCode: 'trigonometrie', title: 'Le phare', status: 'open' },
    { id: '9003-taxi', unitCode: 'fonctions-lineaires-et-affines', title: 'Le taxi', status: 'trying' },
  ];

  it('keeps only the problems whose unitCode is the street unit’s code', () => {
    expect(chapterChallenges(programme, unit).map((p) => p.id)).toEqual(['9001-climbing-gym', '9003-taxi']);
    expect(chapterChallenges(programme, { code: 'trigonometrie' }).map((p) => p.id)).toEqual(['9002-other']);
  });

  it('gives nothing without a payload, a unit or a match (the street stays as it was)', () => {
    expect(chapterChallenges(null, unit)).toEqual([]);
    expect(chapterChallenges(undefined, unit)).toEqual([]);
    expect(chapterChallenges(programme, null)).toEqual([]);
    expect(chapterChallenges(programme, { id: 'puissances' })).toEqual([]);
    expect(chapterChallenges([{ id: 'x', unitCode: null }], { id: null })).toEqual([]);
    expect(stallChallenge([])).toBeNull();
  });

  it('shows the problem he is on first, then one to solve, and counts the others', () => {
    const shown = stallChallenge(chapterChallenges(programme, unit));
    expect(shown.challenge.id).toBe('9003-taxi');
    expect(shown.others).toBe(1);
    const fresh = stallChallenge([
      { id: 'a', status: 'solved' },
      { id: 'b', status: 'locked' },
      { id: 'c', status: 'open' },
    ]);
    expect(fresh.challenge.id).toBe('c');
    expect(stallChallenge([{ id: 'a', status: 'learned' }]).challenge.id).toBe('a');
  });

  it('without a stall, his words are beside his boat, on the stage', () => {
    for (const x of [100, 148, 478, 808, 1050, 1150]) {
      const { bubble, stall } = pavement(x, false);
      expect(stall).toBeNull();
      expect(bubble).toBe(x + 78 + BUBBLE_W > 1258 - STALL.edge ? x - 78 - BUBBLE_W : x + 78);
    }
  });

  it('with a stall, Zéro’s boat, his words and the stall never meet, wherever he stands', () => {
    const counts = [[3], [3, 2], [2, 3, 4], [2, 2, 2, 2], [1, 2, 3, 4, 5], [1, 1, 1, 1, 1, 1]];
    for (const c of counts) {
      for (const shop of streetLayout(c).shops) {
        const x = Math.round(shop.x + shop.w / 2);
        const { bubble, stall } = pavement(x, true);
        const stallFrom = stall === 'left' ? STALL.edge : 1258 - STALL.edge - STALL.w;
        const stallTo = stallFrom + STALL.w;
        const apart = (a0, a1) => a1 <= stallFrom || a0 >= stallTo;
        expect(apart(bubble, bubble + BUBBLE_W), `words at ${bubble}, boat at ${x}`).toBe(true);
        expect(apart(x - 66, x + 66), `boat at ${x}`).toBe(true);
        expect(bubble).toBeGreaterThanOrEqual(STALL.edge);
        expect(bubble + BUBBLE_W).toBeLessThanOrEqual(1258 - STALL.edge);
        expect(bubble + BUBBLE_W <= x - 66 || bubble >= x + 66).toBe(true);
      }
    }
  });

  it('the stall floats on the water, inside the stage', () => {
    expect(STALL.top).toBeGreaterThanOrEqual(620); // the quay's foot
    expect(STALL.top + STALL.h).toBeLessThanOrEqual(712);
  });
});
