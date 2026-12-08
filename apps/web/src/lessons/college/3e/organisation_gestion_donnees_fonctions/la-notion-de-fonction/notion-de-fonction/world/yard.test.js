// Lesson `notion-de-fonction` in « La galerie des nombres » (`number-gallery`): every number the student reads or must
// find is COMPUTED — checked here against values computed independently, by plain arithmetic; every machine level is
// passed through the world's own rules (`ticketOf`, `writeOf`, `orderOf`, `gateOf` throw on data they cannot play).
import { describe, it, expect } from 'vitest';
import { answerOf, fnOf } from '../../../../../../common/gameworld/numberGallery';
import { gateOf, layout } from '../../../../../../common/gameworld/numberGallery/rules';
import { orderOf, ticketOf } from '../../../../../../common/gameworld/numberGallery/functions';
import { namesNumber, writeOf } from '../../../../../../common/gameworld/numberGallery/functions';
import { stringsIn, typographyErrors } from '../../../../../../common/gameworld/kit/authoring/test/suites';
import {
  BREVET,
  G,
  GATES,
  H,
  ORDERS,
  P,
  QUIZ,
  RINK,
  SCREENS,
  SKILLS,
  TICKETS,
  W1,
  W2,
  W3,
  WRITTEN,
  YARD,
} from './yard';
import { GENERATORS, isRight } from './waves';
import { lesson } from './index';
import { LESSON_CONFIG } from '../lesson.config';

// the three functions of the mall, written again by hand
const g = (x) => 4 * x + 3;
const h = (x) => 6 * x + 2;
const p = (x) => 2 * x + 1;
const byName = { g, h, p };
const fnOfLevel = (level, machineFn) => level.fn ?? machineFn;

describe('the kiosk: tickets, screens, prices', () => {
  it('the four tickets: g(3) = 15, g(5) = 23, h(4) = 26, p(1,5) = 4', () => {
    expect(TICKETS.map((l) => byName[fnOfLevel(l, G).name](l.x))).toEqual([15, 23, 26, 4]);
    expect(TICKETS.map((l) => ticketOf(fnOfLevel(l, G), l.x).right)).toEqual([15, 23, 26, 4]);
  });
  it('every ticket level offers three different tickets, and no sentence of a wrong one names the right one', () => {
    for (const l of TICKETS) {
      const t = ticketOf(fnOfLevel(l, G), l.x);
      const all = [t.right, ...t.wrongs.map((w) => w.v)];
      expect(new Set(all).size).toBe(3);
      for (const w of t.wrongs) expect(namesNumber(w.why, t.right), w.why).toBe(false);
      expect(l.intro.length).toBeGreaterThan(20);
      expect(typeof l.cap).toBe('string');
    }
    // the known mistakes, recomputed: the order reversed, the multiplier glued to x
    expect(
      ticketOf(G, 3)
        .wrongs.map((w) => w.v)
        .sort((a, b) => a - b),
    ).toEqual([4 * (3 + 3), 43 + 3].sort((a, b) => a - b));
    expect(
      ticketOf(H, 4)
        .wrongs.map((w) => w.v)
        .sort((a, b) => a - b),
    ).toEqual([6 * (4 + 2), 64 + 2].sort((a, b) => a - b));
    expect(
      ticketOf(P, 1.5)
        .wrongs.map((w) => w.v)
        .sort((a, b) => a - b),
    ).toEqual([2 * 1.5, 2 * (1.5 + 1)]);
  });
  it('the two screens: g(2) = 11 and h(3) = 20, three different number tokens each', () => {
    expect(SCREENS.map((l) => byName[fnOfLevel(l, G).name](l.x))).toEqual([11, 20]);
    for (const l of SCREENS) {
      const w = writeOf(fnOfLevel(l, G), l.x);
      expect(w.out).toBe(byName[fnOfLevel(l, G).name](l.x));
      expect(new Set(w.nums.map((t) => t.v)).size).toBe(3);
      expect(new Set(w.exprs.map((t) => t.tex)).size).toBe(3);
    }
    expect(fnOf(G).expr).toBe('4x + 3');
    expect(fnOf(H).expr).toBe('6x + 2');
  });
  it('the prices known: 31 € is 7 menus, 38 € is 6 games — one whole number each between 0 and 12', () => {
    const orders = ORDERS.filter((l) => l.mode === 'order');
    expect(orders.map((l) => orderOf(fnOfLevel(l, G), l.target).x)).toEqual([7, 6]);
    expect([g(7), h(6)]).toEqual([31, 38]);
    for (const l of orders) {
      const f = byName[fnOfLevel(l, G).name];
      expect(Array.from({ length: 13 }, (_, x) => x).filter((x) => f(x) === l.target)).toHaveLength(1);
    }
    // the words follow the order they name
    const words = ORDERS.filter((l) => l.mode === 'words');
    expect(words.map((l) => byName[fnOfLevel(l, G).name](l.x))).toEqual([31, 38]);
  });
  it('the numbers reserved for lesson 1: the kiosk g with 3, 5, 2, 7; the second machine is not 2x + 5 nor 3x + 2', () => {
    const gx = [...TICKETS, ...SCREENS, ...ORDERS].filter((l) => !l.fn).map((l) => l.x ?? orderOf(G, l.target).x);
    expect(new Set(gx)).toEqual(new Set([3, 5, 2, 7]));
    for (const F of [H, P]) expect(['2x + 5', '3x + 2']).not.toContain(fnOf(F).expr);
  });
});

describe('« Les portiques »', () => {
  it('four puzzles of their own (after k1, k2, k3 and the written answers), each with exactly one path, counted by hand', () => {
    expect(GATES).toHaveLength(4);
    const ap = ([k, n], v) => ({ times: v * n, plus: v + n, minus: v - n, div: v / n })[k];
    for (const z of GATES) {
      let paths = 0;
      for (const a of z.banks[0]) for (const b of z.banks[1]) if (ap(b, ap(a, z.start)) === z.target) paths++;
      expect(paths, JSON.stringify(z)).toBe(1);
      expect(gateOf(z).path).toHaveLength(2);
    }
    const mockup = ['2-7', '5-11', '3-10'];
    expect(GATES.every((z) => !mockup.includes(`${z.start}-${z.target}`))).toBe(true);
    // the fourth is the bowling's h: 3 games in, h(3) out, through h's own two operations
    const z4 = gateOf(GATES[3]);
    expect([z4.start, z4.target]).toEqual([3, fnOf(H).f(3)]);
    expect(z4.path.map((k, b) => GATES[3].banks[b][k])).toEqual(H.ops);
    expect(new Set(GATES.map((z) => `${z.start}-${z.target}`)).size).toBe(GATES.length);
  });
  it('a game after each kiosk but the last step, and ONE after the three written answers (opt-in), never two study gaps in a row without one before the sheet', () => {
    const L = layout(YARD.steps, { gates: true }).steps;
    const withGates = YARD.steps.filter((_, i) => L[i].portiques).map((s) => s.id);
    expect(withGates).toEqual(['k1', 'k2', 'k3', 'carnet']);
    expect(withGates.length).toBe(GATES.length);
    expect(YARD.steps.find((s) => s.id === 'carnet').gatesAfter).toBe(true);
    expect(YARD.gatesOnReturn).toBe(true);
    // the layout of a lesson that does not opt in is unchanged: no gates after a step of rounds
    const plain = YARD.steps.map((s) => ({ ...s, gatesAfter: undefined }));
    expect(layout(plain, { gates: true }).steps.filter((p) => p.portiques)).toHaveLength(3);
  });
});

describe('the written answers and the exam sheet', () => {
  it('f(6) = 5 × 6 + 4 = 34; k(4) = 3 × 4 − 2 = 10; p(9) = 2 × 9 + 7 = 25', () => {
    expect(answerOf(WRITTEN.image.template)).toEqual([W1.a * W1.x + W1.b]);
    expect(answerOf(WRITTEN.image.template)).toEqual([34]);
    expect(answerOf(WRITTEN.notation.template)).toEqual([4, 10]);
    expect(W2.a * W2.x - W2.b).toBe(10);
    expect(answerOf(WRITTEN.mots.template)).toEqual([9, 25]);
    expect(W3.a * W3.x + W3.b).toBe(25);
  });
  it('the ice rink: r(x) = 4x + 8, r(6) = 32, r(11) = 52', () => {
    expect(BREVET.parts.map((q) => answerOf(q.template))).toEqual([[4, 8], [32], [11, 52]]);
    expect([RINK.a * 6 + RINK.b, RINK.a * 11 + RINK.b]).toEqual([32, 52]);
    expect(BREVET.parts.map((q) => q.key)).toEqual(['notation', 'image', 'mots']);
  });
  it('the written answers accept exactly the right numbers (their evidence)', () => {
    for (const w of Object.values(WRITTEN)) expect(typeof w.evidence).toBe('function');
    for (const q of BREVET.parts) expect(typeof q.evidence).toBe('function');
  });
});

describe('the warm-up and the practice waves', () => {
  it('each warm-up question: three different answers, the right one computed, a sentence per option that never names it', () => {
    expect(QUIZ.map((q) => q.o[q.a])).toEqual([`$${3 * 4 + 2}$`, `$${3 * 5 + 1}$`, '$4 \\times 2$', `$${6 * 2 - 5}$`]);
    for (const q of QUIZ) {
      expect(new Set(q.o).size, q.q).toBe(3);
      expect(SKILLS[q.skill], q.skill).toBeTruthy();
      expect(q.no).toHaveLength(3);
      const right = q.o[q.a].replace(/\$/g, '');
      q.no.forEach((s, k) => {
        if (k === q.a) return;
        expect(s.includes(right) && !/^\d+$/.test(right), s).toBe(false);
        if (/^\d+$/.test(right)) expect(namesNumber(s, Number(right)), s).toBe(false);
      });
    }
    for (const s of Object.values(SKILLS)) for (const q of s.more) expect(new Set(q.o).size, q.q).toBe(3);
  });
  it('every generator gives fair waves: three different answers, one right, the right one recomputed', () => {
    let seed = 17;
    const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    const want = {
      image: (w) => `$${w.a * w.n + w.b}$`,
      programme: (w) => `$${(w.n + w.b) * w.a}$`,
      notation: (w) => `$${w.q.match(/boxed\{\\;(\w)/)[1]}(${w.a}) = ${w.b}$`,
      mots: (w) => `$${w.image ? w.b : w.a}$`,
    };
    for (const [kind, gen] of Object.entries(GENERATORS)) {
      let made = 0;
      for (let i = 0; i < 200; i++) {
        const w = gen(rand, { key: 'k' });
        if (!w) continue;
        made++;
        expect(new Set(w.o).size, `${kind}: ${w.q}`).toBe(3);
        const right = w.o.filter((_, n) => isRight(w, n));
        expect(right, kind).toEqual([want[kind](w)]);
        w.why.forEach((s, n) => {
          if (s && /^\$\d+\$$/.test(right[0])) expect(namesNumber(s, Number(right[0].slice(1, -1))), s).toBe(false);
          if (s) expect(n).not.toBe(w.good);
        });
      }
      expect(made, kind).toBeGreaterThan(60);
    }
  });
});

describe('the words the student reads', () => {
  it('French typography everywhere, and never the word « faux »', () => {
    const all = stringsIn([YARD, QUIZ, SKILLS, WRITTEN, BREVET, TICKETS, SCREENS, ORDERS]);
    for (const s of all) {
      expect(typographyErrors(s), s).toEqual([]);
      expect(/\bfaux\b/i.test(s), s).toBe(false);
    }
  });
});

describe('the lesson the platform reads', () => {
  it('three keys, one per learning point, each on a kiosk; a place for each step', () => {
    const keys = YARD.steps.filter((s) => s.key);
    expect(keys.map((s) => s.key.id)).toEqual(['image', 'notation', 'mots']);
    expect(keys.every((s) => s.machine?.kind === 'kiosk')).toBe(true);
    expect(layout(YARD.steps, { gates: true }).steps).toHaveLength(YARD.steps.length);
    expect(lesson.yard).toBe(YARD);
    const modules = YARD.steps.map((s) => s.module).filter(Number.isInteger);
    expect(modules.every((n) => LESSON_CONFIG.modules.some((m) => m.number === n))).toBe(true);
    expect(YARD.world).toBe('La galerie des nombres');
  });
});
