// The lesson compiler (scripts/lib/lessonBuild.mjs): what a blueprint is turned into, on a small blueprint of its own.
import { describe, expect, it } from 'vitest';
import {
  affineAnswer,
  bankFiles,
  coachOf,
  expand,
  fr,
  js,
  knowledgeFile,
  knowledgeGraph,
  lin,
  quad,
  revisionErrors,
  revisionPage,
  specErrors,
} from './lib/lessonBuild.mjs';
import { glueErrors, glueFiles } from './lib/lessonGlue.mjs';

const key = (id, point) => ({
  id,
  point,
  link: `Vers ${id}`,
  card: { title: `Carte ${id}`, subtitle: 'sous-titre' },
  sheet: {
    title: `Règle ${id}`,
    summary: 'Une phrase.',
    rule: 'a + b = {{b + a}}',
    hook: 'accroche',
    example: '2 + 3 = 3 + 2',
    trap: 'piège',
    exam: 'conseil',
    chip: '{{+}}',
  },
  mistake: { title: 'Erreur', of: '2 + 3', wrong: '6', right: '5', why: 'On ajoute, on ne multiplie pas.' },
  example: { title: 'Exemple', subtitle: 's', formula: '4 + 1 = 5', text: 'Texte.' },
  quiz: [
    { q: 'Q1 ?', options: ['bon', 'faux a', 'faux b'], why: 'parce que' },
    { q: 'Q2 ?', options: ['oui', 'non a', 'non b'], why: 'parce que' },
  ],
});
const SPEC = {
  id: 'une-lecon',
  concept: { title: 'Notion', subtitle: 's', text: 't' },
  recall: { title: 'Le rappel', subtitle: 's', text: 't' },
  keys: [key('k1', 'P1'), key('k2', 'P2'), key('k3', 'P3')],
  takeaway: { text: 't' },
  revision: {
    examples: [{ lines: ['a'] }, { lines: ['b'] }, { lines: ['c'] }],
    exercises: [1, 2, 3, 4, 5, 6].map((n) => ({
      title: `Ex ${n}`,
      level: 1,
      ask: 'Calcule.',
      solution: ['$1 + 1 = 2$'],
    })),
    brevet: 'écris une ligne par étape.',
  },
};

describe('the lesson compiler', () => {
  it('a complete blueprint has no error; a missing field, a fifth key or a long card title are named', () => {
    expect(specErrors(SPEC)).toEqual([]);
    expect(revisionErrors(SPEC)).toEqual([]);
    expect(specErrors({ ...SPEC, takeaway: {} })).toEqual(['takeaway.text']);
    const five = [1, 2, 3, 4, 5].map((n) => key(`k${n}`, `P${n}`));
    expect(specErrors({ ...SPEC, keys: five })[0]).toMatch(/^keys: 1 to 4/);
    const long = key('k1', 'P1');
    long.card.title = 'Un titre de carte beaucoup trop long pour la carte';
    expect(specErrors({ ...SPEC, keys: [long] }).join()).toMatch(/over 34 characters/);
    expect(revisionErrors({ ...SPEC, revision: {} }).length).toBe(3);
  });

  it('the map: a spine of keys going down, a mistake and an example under each, every card placed', () => {
    const { graph, positions } = knowledgeGraph(SPEC);
    const ids = graph.nodes.map((n) => n.id);
    expect(ids.length).toBe(2 + 3 * 3 + 1);
    expect(Object.keys(positions).sort()).toEqual([...ids].sort());
    for (const n of graph.nodes) {
      const out = graph.edges.filter((e) => e.from === n.id).map((e) => e.to);
      expect([...n.reveals].sort(), n.id).toEqual(out.sort());
    }
    for (const e of graph.edges)
      expect(positions[e.to][1], `${e.from} → ${e.to}`).toBeGreaterThan(positions[e.from][1]);
    const rows = new Map();
    for (const [x, y] of Object.values(positions)) rows.set(y, [...(rows.get(y) ?? []), x]);
    for (const xs of rows.values()) expect(new Set(xs).size).toBe(xs.length);
    const file = knowledgeFile(SPEC);
    expect(file).toContain('\\\\textcolor{#e11d48}{b + a}');
    expect(file).toMatch(/export const KNOWLEDGE_GRAPH[\s\S]*export const LESSON_KNOWLEDGE[\s\S]*export const CARDS/);
    expect(coachOf(SPEC)).toEqual({ P1: 'k1', P2: 'k2', P3: 'k3' });
  });

  it('the revision page: seven steps in order, the right answer moved, a false equality never written with « = »', () => {
    const page = revisionPage(SPEC);
    expect(page.steps.map((s) => s.id)).toEqual([
      'recall',
      'lesson',
      'examples',
      'traps',
      'exercises',
      'summary',
      'quiz',
    ]);
    expect(page.quiz.map((q) => q.correct)).toEqual([0, 1, 2, 0, 1, 2]);
    for (const q of page.quiz) expect(['bon', 'oui']).toContain(q.options[q.correct]);
    const trap = page.steps[3].blocks[0].body;
    expect(trap[0].p).toBe('Écrire $6$ pour $2 + 3$.');
    expect(trap[2].concl).toBe('$2 + 3 = 5$');
    expect(page.steps[5].blocks[0].rows[0][1]).toBe('$a + b = b + a$');
  });

  it('the bank: families dealt in turn, ten sheets a level, ids in order, French typography outside the formulas', () => {
    const fam = (title, cases) => ({
      title,
      point: 'P1',
      cases,
      build: (n) => ({
        statement: `Calcule : $${n} + 1$ ?`,
        questions: [
          {
            ask: 'Combien ?',
            type: 'rational',
            answer: n + 1,
            format: 'Un nombre entier',
            look: 'l',
            direction: 'd',
            right: 'r',
            wrong: 'w',
            lines: ['$1 = 1$'],
          },
        ],
      }),
    });
    const files = bankFiles(SPEC, { levels: { 1: [fam('A', [1, 2, 3, 4, 5, 6, 7]), fam('B', [10, 20, 30])] } });
    expect(files.length).toBe(10);
    expect(files[0].path).toBe('content/practice/3e/une-lecon/level-1/ex-3e-une-lecon-l1-001.json');
    const sheets = files.map((f) => JSON.parse(f.json));
    expect(sheets.map((s) => s.metadata.title).join('')).toBe('ABABABAAAA');
    expect(sheets[1].questions[0].expectedAnswer).toBe('11');
    expect(sheets[0].statement.content).toBe('Calcule : $1 + 1$ ?');
    expect(sheets[0].questions[0].learningPoints).toEqual([{ code: '3e_une-lecon_P1', role: 'primary' }]);
    expect(() => bankFiles(SPEC, { levels: { 1: [fam('A', [1, 2])] } })).toThrow(/2 sheets only/);
  });

  it('the glue of a flat lesson: every file, its keys and points; the pack names the board only when it exists', () => {
    const mod = (id) => ({ slug: `slug-${id}`, desc: `Module ${id}.` });
    const FLAT = {
      ...SPEC,
      flat: {
        world: 'orchard-day',
        worldName: 'La galerie',
        emoji: '🛒',
        minutes: 50,
        description: 'Une leçon.',
        modules: {
          warm: { desc: 'Échauffement.' },
          k1: mod('k1'),
          k2: mod('k2'),
          k3: mod('k3'),
          fiche: { desc: 'Fiche.' },
          problem: { desc: 'Problème.' },
        },
        practice: {
          nodes: ['k1', 'k2', 'k3'].map((k) => ({ key: k, levels: [[1, 'a']], names: ['Niveau'] })),
          summary: { levels: [[1, 'a']], names: ['Tout'], title: 'Bilan', text: 't' },
        },
      },
    };
    const lesson = { pointsToLearn: ['p1', 'p2', 'p3'] };
    const info = {
      level: 'college',
      grade: '3e',
      chapterId: 'chap',
      chapterTitle: 'Chapitre',
      unitId: 'u',
      unitTitle: 'Unité',
      title: 'Une leçon',
    };
    expect(glueErrors(FLAT, lesson)).toEqual([]);
    expect(glueErrors(FLAT, { pointsToLearn: ['a', 'b', 'c', 'd'] })).toEqual([
      'the learning point P4 is proved by no key',
    ]);
    const files = glueFiles(FLAT, info, lesson);
    expect(files.map((f) => f.path)).toEqual([
      'index.jsx',
      'routes.jsx',
      'lesson.pack.js',
      'lesson.config.js',
      'world/evidence.js',
      'world/practice.js',
      'world/index.js',
    ]);
    const text = (list, p) => list.find((f) => f.path === p).text;
    expect(text(files, 'world/evidence.js')).toContain("const POINTS = { 'k1': 'P1', 'k2': 'P2', 'k3': 'P3' }");
    expect(text(files, 'world/practice.js')).toContain("createBankSittings({ lesson: 'une-lecon', levels: LEVELS })");
    // a world on kit2d: the lesson carries its story, no road (`kit2d/lesson.js › storyLesson`)
    const index = text(files, 'world/index.js');
    expect(index).toContain("import { storyLesson } from '../../../../../../common/gameworld/kit2d/lesson'");
    expect(index).toContain("import { STORY } from './story'");
    expect(index).toContain('export const lesson = storyLesson({\n  story: STORY,\n  yard: YARD,');
    const pack = text(files, 'lesson.pack.js');
    expect(pack).toContain("world: { id: 'orchard-day'");
    expect(pack).toContain('training: true');
    expect(pack).not.toContain('board');
    const boarded = text(glueFiles(FLAT, info, lesson, { board: true }), 'lesson.pack.js');
    expect(boarded).toContain("script: () => import('./board/script.js').then((m) => m.SCRIPT)");
    expect(boarded).toContain("memo: () => import('./board/memo.js').then((m) => m.MEMO)");
    // nothing else of the pack moves
    expect(boarded.replace(/\n {2}\/\/ the lesson on the class board[\s\S]*?\n {2}\},/, '')).toBe(pack);
    // « le monde réglable »: the lesson's road (world/places.js)
    const ROADED = { ...SPEC, flat: { ...FLAT.flat, world: 'tunable-world' } };
    expect(glueErrors(ROADED, lesson)).toEqual([]);
    // a lesson has ONE world (founder, 2026-12-10): a former world kept behind `?monde=<word>` is refused, on any world
    for (const flat of [ROADED.flat, FLAT.flat])
      expect(glueErrors({ ...SPEC, flat: { ...flat, keep: { galerie: 'tunable-world' } } }, lesson)).toEqual([
        'flat.keep: a lesson has ONE world — nothing is kept behind `?monde=<word>` (founder, 2026-12-10)',
      ]);
    const roaded = text(glueFiles(ROADED, info, lesson), 'world/index.js');
    expect(roaded).toContain("import { tunableLesson } from '../../../../../../common/gameworld/tunable'");
    expect(roaded).toContain("import { ROAD } from './places'");
    expect(roaded).toContain('road: ROAD,\n  yard: YARD,');
    expect(roaded).not.toContain('keep');
    expect(text(files, 'world/index.js')).not.toContain('ROAD');
    expect(text(glueFiles(ROADED, info, lesson), 'lesson.pack.js')).toContain("world: { id: 'tunable-world'");
  });

  it('the small algebra of the families and the literal printer', () => {
    expect(lin(2, -3)).toBe('2x − 3');
    expect(lin(1, 4)).toBe('x + 4');
    expect(lin(-1, 0)).toBe('−x');
    expect(quad(1, 0, -25)).toBe('x^2 − 25');
    expect(quad(4, -12, 9)).toBe('4x^2 − 12x + 9');
    expect(expand(1, 3, 1, -3)).toEqual([1, 0, -9]);
    expect(affineAnswer(8, 15)).toBe('8x+15');
    expect(affineAnswer(-1, -2)).toBe('-x-2');
    expect(affineAnswer(12, 0)).toBe('12x');
    expect(js({ a: "l'eau", 'b-c': ['\\times'] })).toBe("{ a: 'l\\'eau', 'b-c': ['\\\\times'] }");
    expect(fr('Quoi ? $a : b$ ; fin')).toBe('Quoi ? $a : b$ ; fin');
  });
});
