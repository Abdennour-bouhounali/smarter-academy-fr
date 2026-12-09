// Lesson `lire-une-fonction` in « Le monde réglable » (`tunable-world`): every number of its road, computed here again
// by hand — Hugo's speed from the atelier's measures written again, the mountain path 10x(10 − x), the day in May —
// and every sentence in French typography, never « faux ». ONE UNKNOWN PER PLACE: four places, four kinds.
import { describe, it, expect } from 'vitest';
import { checkRoad } from '../../../../../../common/gameworld/tunable/lesson';
import { unguessable } from '../../../../../../common/gameworld/tunable/rules';
import { checkLevel, hitsOf } from '../../../../../../common/gameworld/tunable/level/level';
import { checkRide } from '../../../../../../common/gameworld/tunable/ride/ride';
import { checkStakes } from '../../../../../../common/gameworld/tunable/stakes/stakes';
import { answerOf, checkUnits } from '../../../../../../common/gameworld/tunable/units/units';
import { checkWarmup } from '../../../../../../common/gameworld/tunable/warmup/warmup';
import { verifyClaim } from '../../../../../../common/gameworld/kit/claims';
import { stringsIn, typographyErrors } from '../../../../../../common/gameworld/kit/authoring/test/suites';
import { JOUR, POTEAUX, ROAD, SENTIER, VELO } from './places';
import { QUIZ, YARD } from './yard';
import { lesson } from '.';

// Hugo's speed, km/h, minute by minute (the atelier's « À vélo au collège »), and the day in May at Lyon, every 2 h
const SPEED = [0, 14, 18, 20, 16, 12, 22, 25, 18, 10, 0];
const MAY = { 6: 9, 8: 11, 10: 15, 12: 19, 14: 22, 16: 23, 18: 20, 20: 16, 22: 13 };
const hike = (x) => 10 * x * (10 - x); // metres above the car park after x km
const MARK = 10; // the pole of the path is marked every 10 m
const place = (id) => ROAD.places.find((q) => q.id === id);
const goals = (id) => place(id).scene.goals;
const NICE = (v) => v % 5 === 0 || v <= 12;
const SCENES = ROAD.places.slice(1, 5);
// what the student looks for in each place, and what his hand does there: never twice the same
const UNKNOWN = { velo: 'the image', poteaux: 'the point', sentier: 'the antecedents', jour: 'the meaning' };
const GESTURE = {
  velo: 'slides his mark on the pole',
  poteaux: 'types a column, carries its stake to its point',
  sentier: 'stretches a rope, hangs pennants on it',
  jour: 'lays the units on the numbers of a line',
};
const CHECK = { ride: checkRide, stakes: checkStakes, level: checkLevel, units: checkUnits };

describe('the road of « lire-une-fonction » in « Le monde réglable »', () => {
  it('eight places: the warm-up, four scenes, then the written answers, the brevet challenge and the fiche', () => {
    expect(ROAD.places.map((q) => q.id)).toEqual([
      'echauffement',
      'velo',
      'poteaux',
      'sentier',
      'jour',
      'carnet',
      'brevet',
      'fiche',
    ]);
    expect(ROAD.places[0].scene.kind).toBe('warmup');
    expect(ROAD.places.slice(5).every((q) => q.rounds.length >= 1)).toBe(true);
    expect(ROAD.hello).toContain('échauffement');
    expect(place('carnet').rounds).toBe(YARD.steps.find((s) => s.id === 'carnet').rounds);
    expect(() => checkRoad(ROAD, ['tableau', 'image', 'antecedents', 'sens'])).not.toThrow();
    SCENES.forEach((q) => expect(() => CHECK[q.scene.kind](q.scene), q.id).not.toThrow());
  });

  it('one unknown per place: no two places share a scene kind, an unknown or a gesture', () => {
    const kinds = SCENES.map((q) => q.scene.kind);
    expect(kinds).toEqual(['ride', 'stakes', 'level', 'units']);
    expect(new Set(kinds).size).toBe(kinds.length);
    const ids = SCENES.map((q) => q.id);
    expect(Object.keys(UNKNOWN)).toEqual(ids);
    expect(Object.keys(GESTURE)).toEqual(ids);
    expect(new Set(Object.values(UNKNOWN)).size).toBe(ids.length);
    expect(new Set(Object.values(GESTURE)).size).toBe(ids.length);
    // the goal kinds a place plays are its own: no goal kind is played in two places
    const goalKinds = SCENES.map((q) => [...new Set(q.scene.goals.map((gl) => `${q.scene.kind}:${gl.kind}`))]);
    expect(new Set(goalKinds.flat()).size).toBe(goalKinds.flat().length);
    // the mark on the pole is the bike's alone, the rope the path's alone
    expect(SCENES.filter((q) => q.scene.goals.some((gl) => gl.kind === 'image')).map((q) => q.id)).toEqual(['velo']);
    expect(SCENES.filter((q) => q.scene.kind === 'level').map((q) => q.id)).toEqual(['sentier']);
  });

  it('the warm-up: the yard’s questions, every skill with a reminder, another question and the lesson that teaches it', () => {
    const w = ROAD.places[0];
    expect(() => checkWarmup(w.scene)).not.toThrow();
    expect(w.key).toBeUndefined();
    expect(w.scene.items).toBe(QUIZ);
    expect(w.scene.items).toHaveLength(4);
    for (const q of w.scene.items) {
      const skill = w.scene.skills[q.skill];
      expect(skill.recall.length, q.skill).toBeGreaterThan(10);
      expect(skill.more.length, q.skill).toBeGreaterThanOrEqual(1);
      expect(skill.lesson.path, q.skill).toMatch(/^\/courses\/college\/(3e|5e)\/[a-z_]+\/[a-z0-9-]+$/);
      expect(skill.lesson.title.length, q.skill).toBeGreaterThan(3);
      // a lane that is not the right one says what is wrong with HIS choice
      q.no.forEach((no, n) => expect(n === q.a || no.length > 8, q.q).toBe(true));
    }
    // the image of a number and the two words are what the chapter's FIRST lesson taught
    const first = '/courses/college/3e/organisation_gestion_donnees_fonctions/notion-de-fonction';
    expect([w.scene.skills.image.lesson.path, w.scene.skills.mots.lesson.path]).toEqual([first, first]);
  });

  it('the keys are the yard’s, each at its place with its module', () => {
    const key = (id) => YARD.steps.find((s) => s.key?.id === id).key;
    expect(place('velo').key).toBe(key('image'));
    // the posts' key is the yard's, said without « la courbe » (this road brings the curve at the NEXT place)
    expect(place('poteaux').key).toMatchObject({ id: key('tableau').id, name: key('tableau').name });
    expect(place('poteaux').key.rule).toContain('chaque colonne du tableau donne un point');
    expect(place('poteaux').key.rule).not.toMatch(/courbe/);
    expect(place('sentier').key).toBe(key('antecedents'));
    expect(place('jour').key).toBe(key('sens'));
    expect(place('velo').modules).toEqual([0, 2]);
    expect([place('poteaux').module, place('sentier').module, place('jour').module]).toEqual([1, 3, 4]);
    expect([place('brevet').module, place('fiche').module]).toEqual([6, 5]);
  });

  it('the instruments: the roll, the neon, the strip', () => {
    expect(SCENES.map((q) => q.earns ?? [])).toEqual([['roll'], ['neon'], ['strip'], []]);
  });

  it('à vélo: every speed asked is a measure; the one launch cannot be guessed', () => {
    const [image, words, once] = goals('velo');
    expect(image.items.map((x) => SPEED[x])).toEqual([20, 12]);
    expect(VELO.spare.map((x) => SPEED[x])).toEqual([10]);
    // then the same reading, asked in the function's words: « l’image de 7 par v », « v(2) »
    expect(words.items.map((x) => SPEED[x])).toEqual([25, 18]);
    expect(VELO.wordsSpare.map((x) => SPEED[x])).toEqual([18]);
    expect(words.ask(7)).toContain('l’image de $7$ par $v$');
    expect(words.ask(2)).toContain('$v(2) = \\ldots$');
    expect(VELO.once.map((x) => SPEED[x])).toEqual([14, 16, 22]);
    const asked = [...VELO.items, ...VELO.spare, ...VELO.words, ...VELO.wordsSpare];
    expect(new Set([...asked, ...VELO.once]).size).toBe(asked.length + VELO.once.length);
    const seen = asked.map((x) => SPEED[x]);
    VELO.once.forEach((x) => {
      expect(NICE(SPEED[x]), x).toBe(false);
      expect(unguessable(SPEED[x], { min: 12, seen })).toBe(true);
    });
    expect(once.once).toBe(true);
    expect(image.ask(3)).toContain('$3$ min');
  });

  it('les poteaux: each column is 10x(10 − x); he fills three, plants them, the one launch is a column never written', () => {
    const S = place('poteaux').scene;
    const [fill, plant, once, read] = goals('poteaux');
    expect([fill.kind, plant.kind, once.kind, read.kind]).toEqual(['fill', 'plant', 'once', 'read']);
    expect(S.xs.map(S.fn.f)).toEqual([0, 90, 160, 210, 240, 250, 240, 210, 160]);
    expect(S.xs.map(S.fn.f)).toEqual(POTEAUX.posts.map(hike));
    expect(S.known).toEqual([0]);
    expect(fill.xs.map(hike)).toEqual([90, 250, 240]);
    expect(POTEAUX.once.map(hike)).toEqual([160, 210, 210, 160]);
    const seen = POTEAUX.items.map(hike);
    // counted in marks of the pole: 210 m is its 21st mark
    POTEAUX.once.forEach((x) => expect(NICE(hike(x) / MARK) || seen.includes(hike(x)), x).toBe(false));
    expect(S.fn.calc(3)).toBe('10 \\times 3 \\times (10 - 3)');
    expect(S.y.step).toBe(MARK);
    // every image is a mark of the pole, every column a plate of the ground: a stake can be planted exactly
    S.xs.forEach((x) => expect(hike(x) % S.y.step === 0 && x % S.x.step === 0, x).toBe(true));
    // a column is asked with the words of a calculation: « on remplace x par 5 »
    expect(fill.ask(POTEAUX.items[1])).toMatch(/remplace \$x\$ par \$5\$/);
    // the finished table is READ: an image under its number (« l’image de 6 par h », « h(3) »)
    expect(read.xs.map(hike)).toEqual([240, 210]);
    expect(POTEAUX.readSpare.map(hike)).toEqual([210]);
    expect(read.ask(6, 0)).toContain('l’image de $6$ par $h$');
    expect(read.ask(3, 1)).toContain('$h(3) = \\ldots$');
    expect(once.evidence).toBeTypeOf('function');
  });

  it('le sentier: the rope in the table, then on the path — one or two meetings; the one launch has two', () => {
    const S = place('sentier').scene;
    const [table, path, once] = goals('sentier');
    expect([table.ground, path.ground, once.ground]).toEqual(['posts', 'path', 'path']);
    expect(S.posts).toEqual(POTEAUX.posts);
    expect(S.fn.f(3)).toBe(hike(3));
    expect(SENTIER.table.map((y) => hitsOf(S, y, 'posts'))).toEqual([[4, 6]]);
    expect(SENTIER.tableSpare.map((y) => hitsOf(S, y, 'posts'))).toEqual([[1]]);
    expect(SENTIER.items.map((y) => hitsOf(S, y, 'path'))).toEqual([[4, 6], [5]]);
    expect(SENTIER.spare.map((y) => hitsOf(S, y, 'path'))).toEqual([[1]]);
    expect(SENTIER.once.map((y) => hitsOf(S, y, 'path'))).toEqual([
      [3, 7],
      [2, 8],
    ]);
    SENTIER.once.forEach((y) => expect([0, 1, 2, 3, 4, 5, 6, 7, 8].filter((x) => hike(x) === y)).toHaveLength(2));
    // the one launch asks heights no ask of the place met before
    const before = [...SENTIER.table, ...SENTIER.tableSpare, ...SENTIER.items, ...SENTIER.spare];
    SENTIER.once.forEach((y) => expect(before).not.toContain(y));
    // the table first with the word, then the situation, then the word again
    expect(table.ask(240)).toContain('Dans le tableau, quels sont les antécédents de $240$ par $h$');
    expect(path.ask(240)).toContain('À quels endroits');
    expect(path.ask(250)).toContain('les antécédents de $250$ par $h$');
  });

  it('le thermographe: every reading is a measure of the day; both units are asked; the one launch cannot be guessed', () => {
    const S = place('jour').scene;
    const [tag, write, tell, once] = goals('jour');
    expect([tag.kind, write.kind, tell.kind, once.kind]).toEqual(['tag', 'write', 'tell', 'once']);
    expect(tag.xs.map((x) => MAY[x])).toEqual([15, 22]);
    expect(write.xs.map((x) => MAY[x])).toEqual([16, 9]);
    // a reading whose two numbers could be told apart only by their place: both are hours of the band or not
    [...tag.xs, ...write.xs].forEach((x) => expect(MAY[x]).not.toBe(x));
    expect(tell.items.map((it) => answerOf(S, it))).toEqual([
      { n: MAY[18], unit: 'y' },
      { n: 8, unit: 'x' },
    ]);
    expect(MAY[8]).toBe(11);
    expect(JOUR.spare.map((it) => answerOf(S, it))).toEqual([
      { n: MAY[12], unit: 'y' },
      { n: 6, unit: 'x' },
    ]);
    expect(JOUR.once.map((it) => MAY[it.x])).toEqual([23, 13]);
    const seen = [...tag.xs, ...write.xs, ...tell.items.map((it) => it.x ?? answerOf(S, it).n), 12, 6].map(
      (x) => MAY[x],
    );
    JOUR.once.forEach((it) => expect(NICE(MAY[it.x]) || seen.includes(MAY[it.x]), it.x).toBe(false));
    expect(S.sentence).toMatch(/\{x\}\sh, il faisait \{y\}\s°C/);
    expect(tell.ask({ x: 18 })).toMatch(/À \$18\$\sh, quelle température/);
    expect(tell.ask({ y: 11 })).toMatch(/\$11\$\s°C.*Quelle heure/);
  });

  it('every scene has its lesson window: what he lived there, stated as a lesson, with his own example', () => {
    const labels = (id) => place(id).lesson.blocks.map(([l]) => l);
    expect(labels('velo')).toEqual(['Méthode', 'Notation']);
    expect(labels('poteaux')).toEqual(['Définition', 'Méthode', 'À retenir']);
    expect(labels('sentier')).toEqual(['Méthode', 'À retenir', 'À éviter']);
    expect(labels('jour')).toEqual(['Méthode', 'Notation', 'À éviter']);
    const text = (id, x = place(id).lesson.x) =>
      [...place(id).lesson.blocks.map(([, t]) => t), place(id).lesson.example(x)].join(' ');
    // not before its place: the table and a point's two words are the posts'; reading antecedents on a curve is the
    // path's; the units of a day are the last place's
    expect(text('velo')).not.toMatch(/tableau|abscisse|ordonnée|antécédent|°C/);
    expect(text('poteaux')).not.toMatch(/courbe|ligne horizontale|°C/);
    expect(text('sentier')).not.toMatch(/°C/);
    expect(text('poteaux')).toContain('*tableau de valeurs*');
    expect(text('poteaux')).toMatch(/abscisse.*ordonnée/);
    expect(text('sentier')).toContain('ligne horizontale');
    // the examples are computed from the place's function, for what he last launched
    expect(place('velo').lesson.blocks[1][1]).toContain(`$v(3) = ${SPEED[3]}$`);
    expect(place('velo').lesson.example(4)).toContain(`$v(4) = ${SPEED[4]}$`);
    expect(place('poteaux').lesson.example(3)).toContain(`$h(3) = 10 \\times 3 \\times (10 - 3) = ${hike(3)}$`);
    expect(place('poteaux').lesson.example(3)).toContain(`$(3\\,;\\,${hike(3)})$`);
    expect(place('sentier').lesson.example(3)).toContain('$3$ et $7$');
    expect(place('sentier').lesson.example(5)).toContain('un seul antécédent');
    expect(place('jour').lesson.example({ x: 14, y: 19 })).toContain('$t(14) = 19$');
    expect(place('jour').lesson.blocks[1][1]).toContain(`$t(${JOUR.tags[0]}) = ${MAY[JOUR.tags[0]]}$`);
    SCENES.forEach((q) => {
      expect(q.lesson.blocks.length, q.id).toBeLessThanOrEqual(3);
      [...q.lesson.blocks.map(([, t]) => t), q.lesson.example(q.lesson.x)].forEach((t) => {
        expect(typographyErrors(t), t).toEqual([]);
        expect(t, q.id).not.toMatch(/undefined|NaN|null/);
      });
    });
  });

  it('a first-try one launch is evidence the server can check: the right numbers hold, others do not', () => {
    const holds = (build, v) => verifyClaim(build(v).claim);
    const velo = goals('velo')[2].evidence(4);
    expect(velo([16]).key).toBe('image');
    expect(holds(velo, [16])).toBe(true);
    expect(holds(velo, [15])).toBe(false);
    const post = goals('poteaux')[2].evidence(3);
    expect(post([210]).key).toBe('tableau');
    expect(holds(post, [210])).toBe(true);
    expect(holds(post, [240])).toBe(false);
    const flags = goals('sentier')[2].evidence(160);
    expect(flags([2, 8]).key).toBe('antecedents');
    expect(holds(flags, [2, 8])).toBe(true);
    expect(holds(flags, [2])).toBe(false);
    expect(holds(flags, [2, 7.5])).toBe(false);
    const day = goals('jour')[3].evidence({ x: 16 });
    expect(day([23]).key).toBe('sens');
    expect(holds(day, [23])).toBe(true);
    expect(holds(day, [22])).toBe(false);
    // a number given with the other ruler's unit is sent as a number no reading can be
    expect(holds(day, [-1])).toBe(false);
  });

  it('the lesson object carries its road, kept at « ?monde=reglable », and the gallery at « ?monde=galerie »', () => {
    expect(lesson.road).toBe(ROAD);
    expect(lesson.keep).toEqual({ reglable: 'tunable-world', galerie: 'number-gallery' });
    expect(lesson.keys).toEqual(expect.arrayContaining(['tableau', 'image', 'antecedents', 'sens']));
  });

  it('French typography everywhere, and never the word « faux »', () => {
    const asked = (gl) => [...(gl.items ?? []), ...(gl.spare ?? []), ...(gl.xs ?? []), ...(gl.pool ?? [])];
    const asks = SCENES.flatMap((q) => q.scene.goals).flatMap((gl) =>
      gl.ask ? asked(gl).flatMap((it) => [gl.ask(it, 0), gl.ask(it, 1)]) : [],
    );
    const read = ROAD.places.map(({ rounds, ...q }) =>
      q.scene ? { ...q, scene: { ...q.scene, curve: {}, fn: {} } } : q,
    );
    for (const s of [...stringsIn({ ...ROAD, places: read }), ...asks]) {
      expect(typographyErrors(s), s).toEqual([]);
      expect(/\bfaux\b|\bfausse\b/i.test(s), s).toBe(false);
    }
  });
});
