// Lesson `notion-de-fonction` in « Le monde réglable » (`tunable-world`): every number of its road, computed here again
// by hand from the three functions of the shop (g = 4x + 3, h = 6x + 2, p = 2x + 1), and every sentence in French
// typography, never « faux ».
import { describe, it, expect } from 'vitest';
import { checkRoad } from '../../../../../../common/gameworld/tunable/lesson';
import { unguessable } from '../../../../../../common/gameworld/tunable/rules';
import { checkFlow } from '../../../../../../common/gameworld/tunable/flow/flow';
import { checkMystery, found } from '../../../../../../common/gameworld/tunable/mystery/mystery';
import { checkNotate, readLine } from '../../../../../../common/gameworld/tunable/notate/notate';
import { checkPark } from '../../../../../../common/gameworld/tunable/park/park';
import { checkWarmup } from '../../../../../../common/gameworld/tunable/warmup/warmup';
import { verifyClaim } from '../../../../../../common/gameworld/kit/claims';
import { stringsIn, typographyErrors } from '../../../../../../common/gameworld/kit/authoring/test/suites';
import { BORNE, BOWLING, LEA, PARKING, ROAD, modsOf } from './places';
import { G, H, P, QUIZ, YARD } from './yard';
import { lesson } from '.';

const g = (x) => 4 * x + 3;
const h = (x) => 6 * x + 2;
const p = (x) => 2 * x + 1;
const place = (id) => ROAD.places.find((q) => q.id === id);
const goals = (id) => place(id).scene.goals;
const NICE = (v) => v % 5 === 0 || v < 50;

describe('the road of « notion-de-fonction » in « Le monde réglable »', () => {
  it('the machines are the yard’s functions, as the atelier’s modules', () => {
    expect(modsOf(G)).toBe('times:4|plus:3');
    expect(modsOf(H)).toBe('times:6|plus:2');
    expect(modsOf(P)).toBe('times:2|plus:1');
    expect(place('lea').scene.machine.mods).toBe('times:4|plus:3');
    expect(place('bowling').scene.machine.mods).toBe('times:6|plus:2');
    expect(place('borne').scene.machine.mods).toBe('times:4|plus:3');
    expect(place('parking').scene.machine.mods).toBe('times:2|plus:1');
  });

  it('eight places: the warm-up, four scenes — each of its OWN kind —, then the written answers, the brevet challenge and the fiche', () => {
    expect(ROAD.places.map((q) => q.id)).toEqual([
      'echauffement',
      'lea',
      'bowling',
      'borne',
      'parking',
      'carnet',
      'brevet',
      'fiche',
    ]);
    expect(ROAD.places[0].scene.kind).toBe('warmup');
    // one unknown per place: the output, the machine, the writing, the input — four kinds, never twice the same
    expect(ROAD.places.slice(1, 5).map((q) => q.scene.kind)).toEqual(['flow', 'mystery', 'notate', 'park']);
    expect(ROAD.places.slice(5).every((q) => q.rounds.length >= 1)).toBe(true);
    expect(place('carnet').rounds).toBe(YARD.steps.find((s) => s.id === 'carnet').rounds);
    expect(() => checkRoad(ROAD, ['image', 'notation', 'mots'])).not.toThrow();
    const checks = { flow: checkFlow, mystery: checkMystery, notate: checkNotate, park: checkPark };
    ROAD.places.slice(1, 5).forEach((q) => expect(() => checks[q.scene.kind](q.scene), q.id).not.toThrow());
  });

  it('the warm-up: the yard’s questions, every skill with a reminder, another question and the lesson that teaches it', () => {
    const w = ROAD.places[0];
    expect(() => checkWarmup(w.scene)).not.toThrow();
    expect(w.key).toBeUndefined();
    expect(w.scene.items).toBe(QUIZ);
    for (const it of w.scene.items) {
      const skill = w.scene.skills[it.skill];
      expect(skill.lesson.path, it.skill).toMatch(/^\/courses\/college\/(5e|4e)\/nombres_calculs\/[a-z0-9-]+$/);
      expect(skill.lesson.title.length, it.skill).toBeGreaterThan(3);
    }
  });

  it('the keys: l’image at Léa’s, la notation at the borne, les mots at the car park — each with its module', () => {
    expect(place('lea').key.id).toBe('image');
    expect(place('lea').modules).toEqual([0, 1]);
    expect(place('borne').key.id).toBe('notation');
    expect(place('borne').module).toBe(2);
    expect(place('parking').key.id).toBe('mots');
    expect(place('parking').module).toBe(3);
    expect(place('brevet').module).toBe(5);
    expect(place('fiche').module).toBe(4);
    expect(place('lea').key.rule).toContain('4 \\times 6 + 3 = 27');
    expect(place('borne').key.rule).toContain('$g(6) = 27$');
    expect(place('parking').key.rule).toContain('$p(4) = 9$');
    expect(place('parking').key.rule).toContain('$9$ est l’image de $4$ par $p$');
    expect(place('parking').key.rule).toContain('$4$ est un antécédent de $9$ par $p$');
  });

  it('the instruments are earned in order: the roll, the neon, the tag, the strip', () => {
    expect(ROAD.places.slice(1, 5).map((q) => q.earns)).toEqual([['roll'], ['neon'], ['tag'], ['strip']]);
  });

  it('Léa’s third customer asks for the first one’s number again, the others differ, and the big order cannot be guessed', () => {
    const [serve, once] = goals('lea');
    // the same number in, the same price out: he meets it at the first place
    expect(serve.xs.map(g)).toEqual([15, 23, 15]);
    expect(serve.xs[2]).toBe(serve.xs[0]);
    expect(serve.ask(3, { again: true })).toContain('Moi aussi, $3$ menus');
    expect(serve.ask(3)).not.toContain('Moi aussi');
    // a customer who steps up after a miss never repeats a number already seen
    expect(new Set([...LEA.xs, ...LEA.spare]).size).toBe(LEA.xs.length - 1 + LEA.spare.length);
    expect(LEA.once.map(g)).toEqual([151, 119, 187, 139, 167]);
    LEA.once.forEach((x) => {
      expect(NICE(g(x)), x).toBe(false);
      expect(unguessable(g(x))).toBe(true);
    });
    expect(once.kind).toBe('once');
    expect(once.mode).toBe('image');
  });

  it('the bowling: a hidden machine — the rack lets him find it, the test balls are never on the rack', () => {
    const [find] = goals('bowling');
    expect(place('bowling').scene.kind).toBe('mystery');
    expect(goals('bowling')).toHaveLength(1);
    expect(find.balls.map(h)).toEqual([2, 8, 14, 20, 32, 62]);
    // 0 parties gives the shoes alone, two neighbours give the price of a party: the machine can be FOUND, not guessed
    expect(find.balls).toContain(0);
    expect(find.balls.some((x) => find.balls.includes(x + 1))).toBe(true);
    // the test balls he chooses among; three must agree in one run
    expect(find.tests.map(h)).toEqual([26, 38, 44, 50, 56]);
    expect(find.need).toBe(3);
    expect(find.tests.some((x) => find.balls.includes(x))).toBe(false);
    const S = checkMystery(place('bowling').scene);
    const xs = [...find.balls, ...find.tests];
    expect(
      found(
        S.machine.f,
        [
          { k: 'times', n: 6 },
          { k: 'plus', n: 2 },
        ],
        xs,
      ),
    ).toBe(true);
    expect(
      found(
        S.machine.f,
        [
          { k: 'plus', n: 2 },
          { k: 'times', n: 6 },
        ],
        xs,
      ),
    ).toBe(false);
    expect(BOWLING.ruleX).toBe(2);
  });

  it('the borne: receipts he writes as a line, a receipt that cannot exist, customers in notation, the one launch', () => {
    const [write, single, say, once] = goals('borne');
    expect(place('borne').scene.kind).toBe('notate');
    // a receipt read the wrong way round is never true: g(g(x)) ≠ x
    expect(write.xs.map(g)).toEqual([19, 31]);
    write.xs.forEach((x) => expect(readLine(g, { in: 'y', out: 'x' }, x, g(x)).ok).toBe(false));
    write.xs.forEach((x) => expect(readLine(g, { in: 'x', out: 'y' }, x, g(x)).ok).toBe(true));
    // the pairs: the same number of menus, the true price and another one
    expect(single.pairs.map((q) => [g(q.x), q.wrong])).toEqual([
      [15, 18],
      [27, 24],
    ]);
    expect(say.ask(6, 0)).toContain('$g(6)$');
    expect(say.ask(8, 1)).toContain('$g : 8 \\longmapsto');
    expect(say.xs.map(g)).toEqual([27, 35]);
    expect(BORNE.once.map(g)).toEqual([107, 211, 79]);
    BORNE.once.forEach((x) => expect(NICE(g(x)), x).toBe(false));
    expect(once.kind).toBe('once');
  });

  it('the car park: each lost ticket is the price of ONE parked car, the words are asked both ways, the one-launch hours cannot be guessed', () => {
    const [match, words, ask, once] = goals('parking');
    const hours = (y) => (y - 1) / 2;
    expect(place('parking').scene.kind).toBe('park');
    expect(() => checkPark(place('parking').scene)).not.toThrow();
    expect(match.cars.map(p)).toEqual([5, 9, 11, 15]);
    expect(match.tickets.map(hours)).toEqual([4, 7]);
    match.tickets.forEach((y) => expect(match.cars.filter((c) => p(c) === y)).toHaveLength(1));
    // the receipts he lays the two words on: p(3) = 7, p(6) = 13 — two different numbers each
    expect(words.xs.map(p)).toEqual([7, 13]);
    // the drivers who speak with the two words: an image asked, then an antecedent asked — he ACTS on each word
    const [byImage, byWord] = ask.items;
    expect(byImage.word).toBe('image');
    expect(ask.ask({ word: 'image', x: 8 })).toContain('l’image de $8$ par $p$');
    expect(byImage.xs.map(p)).toEqual([17, 21, 25]);
    expect(byWord.word).toBe('antecedent');
    expect(ask.ask({ word: 'antecedent', y: 23 })).toContain('un antécédent de $23$ par $p$');
    expect(byWord.ys.map(hours)).toEqual([11, 13, 15]);
    expect(byWord.ys.some((y) => match.tickets.includes(y) || byImage.xs.map(p).includes(y))).toBe(false);
    expect(once.ask({ word: 'antecedent', y: 39 })).toContain('l’antécédent de $39$ par $p$');
    expect(PARKING.once.map(hours)).toEqual([19, 23, 26]);
    PARKING.once.forEach((y) => {
      expect(Number.isInteger(hours(y))).toBe(true);
      expect(hours(y) % 5 === 0 || hours(y) < 12, y).toBe(false);
    });
    expect(once.kind).toBe('once');
  });

  it('every place of the machine has its lesson window: what he lived there, stated as a lesson, with his own example', () => {
    const labels = (id) => place(id).lesson.blocks.map(([l]) => l);
    expect(labels('lea')).toEqual(['Vocabulaire', 'Méthode']);
    expect(labels('bowling')).toEqual(['Définition', 'Notation']);
    expect(labels('borne')).toEqual(['Définition', 'Notation', 'Notation']);
    expect(labels('parking')).toEqual(['Vocabulaire', 'À retenir', 'À éviter']);
    // the two words are stated at the car park, where its customers made him act on them — not before
    expect(JSON.stringify(place('lea').lesson)).not.toContain('antécédent');
    expect(JSON.stringify(place('borne').lesson)).not.toContain('antécédent');
    expect(place('parking').lesson.blocks[0][1]).toContain('*un antécédent*');
    // the example is computed from the place's function, for the number he launched
    expect(place('lea').lesson.example(3)).toContain('$4 \\times 3 + 3 = 15$');
    // the notation « g(3) » is the borne's: the places before it never write it in their window
    ['lea', 'bowling'].forEach((id) => expect(place(id).lesson.example(3)).not.toMatch(/[gh]\(3\)/));
    expect(place('lea').key.rule).not.toMatch(/g\(|\$x\$/);
    expect(place('borne').lesson.example(26)).toContain('$g(26) = 4 \\times 26 + 3 = 107$');
    expect(place('bowling').lesson.example(2)).toContain('= 14$');
    expect(place('parking').lesson.example(4)).toContain('$9$ est l’image de $4$');
    ['lea', 'bowling', 'borne', 'parking'].forEach((id) => {
      const l = place(id).lesson;
      expect(l.blocks.length, id).toBeLessThanOrEqual(3);
      [...l.blocks.map(([, t]) => t), l.example(l.x)].forEach((t) => expect(typographyErrors(t), t).toEqual([]));
    });
  });

  it('a first-try one launch is evidence the server can check: the right number holds, another does not', () => {
    const holds = (build, v) => {
      const ev = build([v]);
      return verifyClaim(ev.claim);
    };
    const lea = goals('lea')[1].evidence(37);
    expect(lea([151]).key).toBe('image');
    expect(holds(lea, 151)).toBe(true);
    expect(holds(lea, 150)).toBe(false);
    const borne = goals('borne')[3].evidence(26);
    expect(borne([107]).key).toBe('notation');
    expect(holds(borne, 107)).toBe(true);
    expect(holds(borne, 108)).toBe(false);
    const parking = goals('parking')[3].evidence(39);
    expect(parking([19]).key).toBe('mots');
    expect(holds(parking, 19)).toBe(true);
    expect(holds(parking, 20)).toBe(false);
  });

  it('the lesson object carries its road, kept at « ?monde=reglable », and the gallery at « ?monde=galerie »', () => {
    expect(lesson.road).toBe(ROAD);
    expect(lesson.keep).toEqual({ reglable: 'tunable-world', galerie: 'number-gallery' });
    expect(lesson.keys).toEqual(expect.arrayContaining(['image', 'notation', 'mots']));
  });

  it('French typography everywhere, and never the word « faux »', () => {
    const asks = ROAD.places
      .slice(1, 5)
      .flatMap((q) => q.scene.goals)
      .flatMap((gl) => [gl.ask?.(gl.xs?.[0] ?? gl.x ?? gl.pool?.[0] ?? gl.targets?.[0] ?? 1) ?? '']);
    // the car park's drivers speak of an item (a word and its number), not of a bare number
    const [, , parkAsk, parkOnce] = goals('parking');
    asks.push(
      parkAsk.ask({ word: 'image', x: PARKING.images[0] }),
      parkAsk.ask({ word: 'antecedent', y: PARKING.antecedents[0] }),
      parkOnce.ask({ word: 'antecedent', y: PARKING.once[0] }),
    );
    // what the student reads (the machine's modules are data: `times:4|plus:3`)
    const read = ROAD.places.map(({ rounds, ...q }) =>
      q.scene?.machine ? { ...q, scene: { ...q.scene, machine: { ...q.scene.machine, mods: '' } } } : q,
    );
    const strings = [...stringsIn({ ...ROAD, places: read }), ...asks];
    for (const s of strings) {
      expect(typographyErrors(s), s).toEqual([]);
      expect(/\bfaux\b|\bfausse\b/i.test(s), s).toBe(false);
    }
  });
});
