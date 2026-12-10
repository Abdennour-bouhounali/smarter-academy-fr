import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fr from '../../../i18n/locales/fr/mathlab.json';
import { MATH_LAB_TOOLS, getMathLabTool } from '../toolRegistry';
import { toolCapabilities } from '../labScope';
import { createDefiBus, passedDefis, readEarned, writeEarned, readStripOpen, writeStripOpen } from './defiKit';
import { parseEquation, applyOperation } from '../tools/algebra/equation.js';
import * as R from '../tools/algebra/rational.js';

/** Le document NEUF d'un instrument, tel que la page le crée (mathLabDocument.js) : dans son atelier, avec ses capacités. */
function freshData(tool) {
  const scope = tool.scopes === 'common' ? null : 'moyen';

  return tool.createInitialData(undefined, { scope, capabilities: toolCapabilities(tool, scope) });
}

const withDefis = MATH_LAB_TOOLS.filter((tool) => typeof tool.loadDefis === 'function');
const load = async (id) => (await getMathLabTool(id).loadDefis()).default;
const passed = async (id, data) => passedDefis(await load(id), data);

/** Un chemin d'équation : la saisie, puis chaque opération appliquée aux deux membres. */
function path(source, operations) {
  const steps = [{ equation: parseEquation(source).equation, operation: null, flipped: false }];
  for (const operation of operations) {
    const next = applyOperation(steps[steps.length - 1].equation, operation);
    steps.push({ equation: next.equation, operation, flipped: next.flipped });
  }

  return { source, steps, cursor: steps.length - 1 };
}

describe('les défis de Zéro — ce que chaque instrument propose', () => {
  it('les dix instruments du collège et le tableau ont leurs défis', () => {
    expect(withDefis.map((tool) => tool.id).sort()).toEqual([
      'algebra', 'functionGrapher', 'geometry3d', 'logic', 'measurement', 'numberLab', 'probabilityStats', 'transformations', 'trigonometry', 'whiteboard',
    ]);
  });

  it.each(withDefis.map((tool) => [tool.id, tool]))('%s : trois défis, des identifiants uniques, une phrase pour chacun', async (id) => {
    const defis = await load(id);
    expect(defis).toHaveLength(3);
    expect(new Set(defis.map((defi) => defi.id)).size).toBe(3);
    for (const defi of defis) {
      expect(defi.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(typeof defi.check).toBe('function');
      expect(typeof fr.defis.tools[id][defi.id]).toBe('string');
    }
    // aucune phrase orpheline dans la langue
    expect(Object.keys(fr.defis.tools[id]).sort()).toEqual(defis.map((defi) => defi.id).sort());
  });

  it.each(withDefis.map((tool) => [tool.id, tool]))('%s : un document neuf ne gagne RIEN', async (id, tool) => {
    expect(await passed(id, freshData(tool))).toEqual([]);
  });
});

describe('les défis de Zéro — ce que l’élève doit avoir FAIT pour gagner', () => {
  it('le tableau : deux formes, une flèche entre elles, un mot', async () => {
    const base = freshData(getMathLabTool('whiteboard'));
    const shapes = [{ type: 'rectangle' }, { type: 'ellipse' }];
    expect(await passed('whiteboard', { ...base, elements: shapes })).toEqual(['deux-formes']);
    expect(await passed('whiteboard', { ...base, elements: [...shapes, { type: 'arrow' }] })).toEqual(['deux-formes', 'une-fleche']);
    expect(await passed('whiteboard', { ...base, elements: [{ type: 'text', text: 'aire' }] })).toEqual(['un-mot']);
    // une forme effacée ou un texte vide ne comptent pas
    expect(await passed('whiteboard', { ...base, elements: [{ type: 'rectangle' }, { type: 'ellipse', isDeleted: true }, { type: 'text', text: '  ' }] })).toEqual([]);
  });

  it('le traceur : une droite est reconnue à ses valeurs, pas à son écriture', async () => {
    const base = freshData(getMathLabTool('functionGrapher'));
    const fn = (expression, visible = true) => ({ id: expression, name: 'f', expression, visible });
    expect(await passed('functionGrapher', { ...base, functions: [fn('3x')] })).toEqual(['par-l-origine']);
    expect(await passed('functionGrapher', { ...base, functions: [fn('x+x')] })).toEqual(['par-l-origine']);
    // l'axe des abscisses, une parabole, une droite cachée : rien
    expect(await passed('functionGrapher', { ...base, functions: [fn('0'), fn('x^2'), fn('3x', false)] })).toEqual([]);
    expect(await passed('functionGrapher', { ...base, functions: [fn('2x+1'), fn('2x-4')] })).toEqual(['deux-paralleles']);
    // la même droite écrite deux fois n'est pas « deux parallèles »
    expect(await passed('functionGrapher', { ...base, functions: [fn('2x+1'), fn('1+2x')] })).toEqual([]);
    expect(await passed('functionGrapher', { ...base, functions: [fn('x+1'), fn('-2x+7')] })).toEqual(['croisement-2-3']);
    expect(await passed('functionGrapher', { ...base, functions: [fn('x+1'), fn('-2x+8')] })).toEqual([]);
  });

  it('les solides : le volume est celui que ses dimensions donnent', async () => {
    const base = freshData(getMathLabTool('geometry3d'));
    expect(await passed('geometry3d', { ...base, shape: 'cube', dimensions: { side: 3 } })).toEqual(['cube-27']);
    expect(await passed('geometry3d', { ...base, shape: 'cuboid', dimensions: { length: 5, width: 2, height: 3 } })).toEqual(['pave-30']);
    expect(await passed('geometry3d', { ...base, shape: 'cuboid', dimensions: { length: 4, width: 2, height: 3 } })).toEqual([]);
    expect(await passed('geometry3d', { ...base, shape: 'sphere', dimensions: { radius: 2.5 } })).toEqual(['boule-5']);
    expect(await passed('geometry3d', { ...base, shape: 'sphere', dimensions: { radius: 5 } })).toEqual([]);
  });

  it('les probabilités : une expérience LANCÉE, une série de moyenne 12', async () => {
    const base = freshData(getMathLabTool('probabilityStats'));
    expect(await passed('probabilityStats', { ...base, simulation: { experimentId: 'coin', total: 1000 } })).toEqual(['mille-lancers']);
    expect(await passed('probabilityStats', { ...base, simulation: { experimentId: 'coin', total: 999 } })).toEqual([]);
    expect(await passed('probabilityStats', { ...base, simulation: { experimentId: 'twoDice', total: 500 } })).toEqual(['deux-des']);
    expect(await passed('probabilityStats', { ...base, dataset: '10 ; 11 ; 12 ; 13 ; 14' })).toEqual(['moyenne-12']);
    expect(await passed('probabilityStats', { ...base, dataset: '9,5 ; 12 ; 14,5 ; 8 ; 16' })).toEqual(['moyenne-12']);
    // toutes égales, ou quatre valeurs, ou une valeur illisible : rien
    expect(await passed('probabilityStats', { ...base, dataset: '12 ; 12 ; 12 ; 12 ; 12' })).toEqual([]);
    expect(await passed('probabilityStats', { ...base, dataset: '10 ; 12 ; 12 ; 14' })).toEqual([]);
    expect(await passed('probabilityStats', { ...base, dataset: '10 ; 11 ; 12 ; 13 ; 14 ; abc' })).toEqual([]);
  });

  it('l’algèbre : une équation MENÉE jusqu’à « x = … », jamais tapée résolue', async () => {
    const base = freshData(getMathLabTool('algebra'));
    const three = R.makeRational(3);
    const two = R.makeRational(2);
    const solved = path('2x + 3 = 11', [{ kind: 'subtract', value: three }, { kind: 'divide', value: two }]);
    expect(await passed('algebra', { ...base, ...solved })).toEqual(['isoler-x']);
    // une seule opération faite : pas encore
    expect(await passed('algebra', { ...base, ...path('2x + 3 = 11', [{ kind: 'subtract', value: three }]) })).toEqual([]);
    // revenu en arrière dans le chemin : plus résolue
    expect(await passed('algebra', { ...base, ...solved, cursor: 1 })).toEqual([]);
    // « x = 5 » tapé tel quel ne gagne rien
    expect(await passed('algebra', { ...base, ...path('x = 5', []) })).toEqual([]);
    const five = path('2x + 3 = 13', [{ kind: 'subtract', value: three }, { kind: 'divide', value: two }]);
    expect(await passed('algebra', { ...base, ...five })).toEqual(['isoler-x', 'solution-5']);
    expect(await passed('algebra', { ...base, section: 'functions', functions: { ...base.functions, family: 'affine', a: -2, b: 3 } })).toEqual(['droite-qui-descend']);
    expect(await passed('algebra', { ...base, section: 'functions', functions: { ...base.functions, family: 'affine', a: 2, b: 3 } })).toEqual([]);
  });

  it('la trigonométrie : le triangle que le labo résout', async () => {
    const base = freshData(getMathLabTool('trigonometry'));
    expect(await passed('trigonometry', { ...base, triangle: { ...base.triangle, given: 'angle-hyp', angle: 45, hypotenuse: 10 } })).toEqual(['cotes-egaux']);
    expect(await passed('trigonometry', { ...base, triangle: { ...base.triangle, given: 'opp-adj', opposite: 6, adjacent: 6 } })).toEqual(['cotes-egaux']);
    expect(await passed('trigonometry', { ...base, triangle: { ...base.triangle, given: 'opp-adj', opposite: 4, adjacent: 3 } })).toEqual(['trois-quatre-cinq']);
    expect(await passed('trigonometry', { ...base, triangle: { ...base.triangle, given: 'opp-hyp', opposite: 3, hypotenuse: 5 } })).toEqual(['trois-quatre-cinq']);
    expect(await passed('trigonometry', { ...base, practice: { ...base.practice, solved: 3 } })).toEqual(['trois-reussites']);
    expect(await passed('trigonometry', { ...base, practice: { ...base.practice, solved: 2 } })).toEqual([]);
  });

  it('les transformations : la pile de pas de la scène où il en est', async () => {
    const base = freshData(getMathLabTool('transformations'));
    const scene = base.history[base.cursor];
    const withSteps = (steps) => ({ ...base, history: [{ ...scene, steps }], cursor: 0 });
    const step = (kind, more) => ({ id: `${kind}-${JSON.stringify(more)}`, kind, enabled: true, ...more });
    expect(await passed('transformations', withSteps([step('reflection', { axis: { type: 'yAxis' } })]))).toEqual(['symetrie-axiale']);
    // la symétrie centrale n'est pas une symétrie axiale ; un pas éteint ne compte pas
    expect(await passed('transformations', withSteps([step('reflection', { axis: { type: 'origin' } })]))).toEqual([]);
    expect(await passed('transformations', withSteps([{ ...step('reflection', { axis: { type: 'yAxis' } }), enabled: false }]))).toEqual([]);
    expect(await passed('transformations', withSteps([step('translation', { vx: 3, vy: 2 }), step('translation', { vx: -3, vy: -2 })]))).toEqual(['aller-retour']);
    expect(await passed('transformations', withSteps([step('reflection', { axis: { type: 'xAxis' } }), step('reflection', { axis: { type: 'xAxis' } })]))).toEqual(['symetrie-axiale', 'aller-retour']);
    // deux pas qui ne bougent rien, ou qui ne ramènent pas : rien
    expect(await passed('transformations', withSteps([step('translation', { vx: 0, vy: 0 }), step('translation', { vx: 0, vy: 0 })]))).toEqual([]);
    expect(await passed('transformations', withSteps([step('translation', { vx: 3, vy: 2 }), step('translation', { vx: -3, vy: 2 })]))).toEqual([]);
    expect(await passed('transformations', { ...base, practice: { solved: 1, attempts: 2 } })).toEqual(['une-reussite']);
  });

  it('le labo des nombres : le nombre exploré, les deux nombres du PGCD, la droite', async () => {
    const base = freshData(getMathLabTool('numberLab'));
    expect(await passed('numberLab', { ...base, explorer: { value: 101 } })).toEqual(['premier-100']);
    expect(await passed('numberLab', { ...base, explorer: { value: 97 } })).toEqual([]);
    expect(await passed('numberLab', { ...base, explorer: { value: 111 } })).toEqual([]);
    expect(await passed('numberLab', { ...base, gcdLcm: { ...base.gcdLcm, a: 45, b: 30 } })).toEqual(['pgcd-15']);
    expect(await passed('numberLab', { ...base, gcdLcm: { ...base.gcdLcm, a: 15, b: 15 } })).toEqual([]);
    expect(await passed('numberLab', { ...base, line: { ...base.line, points: [{ n: 1, d: 4 }, { n: 5, d: 4 }] } })).toEqual(['cinq-quarts']);
    expect(await passed('numberLab', { ...base, line: { ...base.line, points: [{ n: 10, d: 8 }] } })).toEqual(['cinq-quarts']);
  });

  it('la logique : un contre-exemple TROUVÉ, ici puis ailleurs', async () => {
    const base = freshData(getMathLabTool('logic'));
    expect(await passed('logic', { ...base, counterexample: { ...base.counterexample, tried: [4], found: null } })).toEqual([]);
    expect(await passed('logic', { ...base, counterexample: { ...base.counterexample, tried: [3], found: 3 } })).toEqual(['un-contre-exemple']);
    expect(await passed('logic', { ...base, counterexample: { ...base.counterexample, id: 'une-autre', found: 0 } })).toEqual(['un-contre-exemple', 'une-autre-affirmation']);
    expect(await passed('logic', { ...base, practice: { ...base.practice, solved: 3 } })).toEqual(['trois-reussites']);
  });

  it('les mesures : le carnet de chaque enquête', async () => {
    const base = freshData(getMathLabTool('measurement'));
    const record = (observations, stage) => ({ observations: Array.from({ length: observations }, (_, i) => ({ id: i })), rule: null, stage, hintsUsed: 0, tests: [] });
    expect(await passed('measurement', { ...base, records: { a: record(2, 'conjecturing') } })).toEqual([]);
    expect(await passed('measurement', { ...base, records: { a: record(3, 'conjecturing') } })).toEqual(['trois-mesures']);
    expect(await passed('measurement', { ...base, records: { a: record(3, 'found') } })).toEqual(['trois-mesures', 'une-regle']);
    expect(await passed('measurement', { ...base, records: { a: record(3, 'found'), b: record(2, 'explained') } })).toEqual(['trois-mesures', 'une-regle', 'deux-enquetes']);
  });
});

describe('les défis de Zéro — l’outillage', () => {
  // les rouages vivent dans le stockage du navigateur : un petit le remplace ici
  beforeEach(() => {
    const kept = new Map();
    vi.stubGlobal('localStorage', { getItem: (key) => kept.get(key) ?? null, setItem: (key, value) => kept.set(key, String(value)), removeItem: (key) => kept.delete(key) });
  });
  afterEach(() => vi.unstubAllGlobals());

  it('un `check` qui jette ne gagne rien et ne casse rien ; un document absent non plus', () => {
    const defis = [{ id: 'a', check: () => { throw new Error('forme inattendue'); } }, { id: 'b', check: () => true }, { id: 'c', check: () => 1 }];
    expect(passedDefis(defis, {})).toEqual(['b']);
    expect(passedDefis(defis, null)).toEqual([]);
    expect(passedDefis(null, {})).toEqual([]);
  });

  it('le fil porte le document à qui l’écoute, et se quitte', () => {
    const bus = createDefiBus();
    const seen = [];
    const off = bus.subscribe((data) => seen.push(data));
    bus.emit({ n: 1 });
    off();
    bus.emit({ n: 2 });
    expect(seen).toEqual([{ n: 1 }]);
  });

  it('les rouages gagnés sont gardés par instrument, sans doublon', () => {
    expect(readEarned('geometry3d')).toEqual([]);
    writeEarned('geometry3d', ['cube-27', 'cube-27', 'pave-30']);
    writeEarned('numberLab', ['pgcd-15']);
    expect(readEarned('geometry3d')).toEqual(['cube-27', 'pave-30']);
    expect(readEarned('numberLab')).toEqual(['pgcd-15']);
  });

  it('la bande est dépliée par défaut, et se souvient d’avoir été rangée', () => {
    expect(readStripOpen()).toBe(true);
    writeStripOpen(false);
    expect(readStripOpen()).toBe(false);
    writeStripOpen(true);
    expect(readStripOpen()).toBe(true);
  });
});
