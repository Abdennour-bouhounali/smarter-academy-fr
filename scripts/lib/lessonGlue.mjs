/**
 * THE LESSON COMPILER, PART TWO — THE GLUE OF A FLAT LESSON (owner, 2026-12-01: « try always to generate script for
 * generating the code that will be repeated »). PURE: text in, text out; `scripts/lesson-build.mjs` reads and writes.
 * From the SAME blueprint as the knowledge sheets (`lesson.blueprint.mjs`), its `flat` part gives every file of a flat
 * lesson that holds no design:
 *
 *   index.jsx, routes.jsx       the lesson's home and its routes
 *   lesson.pack.js              what the lesson gives the platform (world, knowledge, coach, revision, training, and
 *                               `board` once its `board/script.js` and `board/memo.js` are written)
 *   lesson.config.js            its identity and its MODULES (the warm-up, one per key, the fiche, the problem, the
 *                               evaluation) — the numbers the yard's steps name (`step.module`)
 *   world/index.js              the lesson object the world reads (`vaultLesson`)
 *   world/evidence.js           which savoir-faire each key proves
 *   world/practice.js           « Espace d’entraînement »: the ladder (its waves come from the lesson's own
 *                               `world/waves.js`), the map, the bank sittings, the journey
 *
 * What stays written by hand: `world/yard.js` (the keys and their steps), `world/waves.js` (the run's questions), the
 * walk's descriptor — and, on `tunable-world`, `world/places.js` (the road of places, `ROAD`); in a world on kit2d,
 * `world/story.js` (`STORY`); in « Ligne Express », `world/express.js` (`EXPRESS`).
 *
 * THE `flat` PART:
 *   { world: 'orchard-day', worldName, emoji, minutes, description, include: [], exclude: [],
 *     (a lesson has ONE world — founder, 2026-12-10: `keep`, a former world behind `?monde=<word>`, is REFUSED)
 *     modules: { warm: { slug?, title?, desc, action? }, <key id>: { slug, title?, desc, action?, minutes? }, …,
 *                fiche: { desc }, problem: { desc }, evaluation?: { desc } },
 *     practice: { nodes: [{ key, levels: [[speed, kind, …]], names: [], edge? }],
 *                 summary: { levels: [[speed, [kind, { key }], …]], names, title, text, edge? },
 *                 notes: { <key id>: sentence }, sheets?: [4, 4, 4, 3, 3] } }
 * A key proves ONE savoir-faire (`key.point`): a lesson of n learning points has n keys.
 */
import { HEADER, coachOf, js, jsFr } from './lessonBuild.mjs';

const WORLDS = {
  // « le monde réglable » (2026-12-03): a ROAD of places, the lesson's own (`world/places.js › ROAD`, by hand). It plays
  // the lessons not yet rebuilt in their own world on kit2d and is deleted with the last of them.
  'tunable-world': {
    dir: 'tunable',
    lessonFn: 'tunableLesson',
    road: true,
    comment: 'the FLAT world « Le monde réglable » (no three.js)',
  },
  // « Ligne Express » (2026-12-06): an evening of deliveries; the content is the lesson's `world/express.js › EXPRESS`
  // (by hand), given by `kit2d/lesson.js › storyLesson`
  'ligne-express': {
    dir: 'kit2d/lesson',
    lessonFn: 'storyLesson',
    express: true,
    comment: 'the FLAT world « Ligne Express » (no three.js)',
  },
  // A WORLD ON KIT2D (`npm run world2d:new`, 2026-12-08): the content is the lesson's story (`world/story.js › STORY`, by
  // hand) that `mountWorld2d` plays, given by `kit2d/lesson.js › storyLesson`. No road, no former world. The scaffold
  // adds one entry per new world below.
  'science-stand': {
    dir: 'kit2d/lesson',
    lessonFn: 'storyLesson',
    story: true,
    comment: 'the FLAT world « Le stand du club sciences » on kit2d (no three.js)',
  },
  'party-road': {
    dir: 'kit2d/lesson',
    lessonFn: 'storyLesson',
    story: true,
    comment: 'the FLAT world « En route pour la fête » on kit2d (no three.js)',
  },
  'panoramic-tower': {
    dir: 'kit2d/lesson',
    lessonFn: 'storyLesson',
    story: true,
    comment: 'the FLAT world « La tour panoramique » on kit2d (no three.js)',
  },
  'affiches-du-vernissage': {
    dir: 'kit2d/lesson',
    lessonFn: 'storyLesson',
    story: true,
    comment: 'the FLAT world « Les affiches du vernissage » on kit2d (no three.js)',
  },
  'food-truck': {
    dir: 'kit2d/lesson',
    lessonFn: 'storyLesson',
    story: true,
    comment: 'the FLAT world « Le food-truck de Léa » on kit2d (no three.js)',
  },
  'rocket-club': {
    dir: 'kit2d/lesson',
    lessonFn: 'storyLesson',
    story: true,
    comment: 'the FLAT world « Le club fusée » on kit2d (no three.js)',
  },
  'snow-week': {
    dir: 'kit2d/lesson',
    lessonFn: 'storyLesson',
    story: true,
    comment: 'the FLAT world « Une semaine à la neige » on kit2d (no three.js)',
  },
  'orchard-day': {
    dir: 'kit2d/lesson',
    lessonFn: 'storyLesson',
    story: true,
    comment: 'the FLAT world « La journée au verger » on kit2d (no three.js)',
  },
  'bd-festival': {
    dir: 'kit2d/lesson',
    lessonFn: 'storyLesson',
    story: true,
    comment: 'the FLAT world « Le festival de la BD » on kit2d (no three.js)',
  },
  'cake-frame': {
    dir: 'kit2d/lesson',
    lessonFn: 'storyLesson',
    story: true,
    comment: 'the FLAT world « Le cadre extensible » on kit2d (no three.js)',
  },
  'judo-tournament': {
    dir: 'kit2d/lesson',
    lessonFn: 'storyLesson',
    story: true,
    comment: 'the FLAT world « Le tournoi de judo » on kit2d (no three.js)',
  },
  'talent-show': {
    dir: 'kit2d/lesson',
    lessonFn: 'storyLesson',
    story: true,
    comment: 'the FLAT world « La soirée des talents » on kit2d (no three.js)',
  },
  'schoolbag-day': {
    dir: 'kit2d/lesson',
    lessonFn: 'storyLesson',
    story: true,
    comment: 'the FLAT world « La pesée des cartables » on kit2d (no three.js)',
  },
  'games-saturday': {
    dir: 'kit2d/lesson',
    lessonFn: 'storyLesson',
    story: true,
    comment: 'the FLAT world « Le samedi des jeux » on kit2d (no three.js)',
  },
  'school-fablab': {
    dir: 'kit2d/lesson',
    lessonFn: 'storyLesson',
    story: true,
    comment: 'the FLAT world « Le fablab du collège » on kit2d (no three.js)',
  },
  'honey-harvest': {
    dir: 'kit2d/lesson',
    lessonFn: 'storyLesson',
    story: true,
    comment: 'the FLAT world « La récolte du rucher » on kit2d (no three.js)',
  },
  'nest-boxes': {
    dir: 'kit2d/lesson',
    lessonFn: 'storyLesson',
    story: true,
    comment: 'the FLAT world « L’atelier des nichoirs » on kit2d (no three.js)',
  },
  'mural-wall': {
    dir: 'kit2d/lesson',
    lessonFn: 'storyLesson',
    story: true,
    comment: 'the FLAT world « La fresque du préau » on kit2d (no three.js)',
  },
  'orienteering-race': {
    dir: 'kit2d/lesson',
    lessonFn: 'storyLesson',
    story: true,
    comment: 'the FLAT world « La course d’orientation » on kit2d (no three.js)',
  },
  'automata-museum': {
    dir: 'kit2d/lesson',
    lessonFn: 'storyLesson',
    story: true,
    comment: 'the FLAT world « Le musée des automates » on kit2d (no three.js)',
  },
  'giant-game': {
    dir: 'kit2d/lesson',
    lessonFn: 'storyLesson',
    story: true,
    comment: 'the FLAT world « Le jeu géant » on kit2d (no three.js)',
  },
  'island-day': {
    dir: 'kit2d/lesson',
    lessonFn: 'storyLesson',
    story: true,
    comment: 'the FLAT world « Une journée sur l’île » on kit2d (no three.js)',
  },
  'water-jets': {
    dir: 'kit2d/lesson',
    lessonFn: 'storyLesson',
    story: true,
    comment: 'the FLAT world « La place aux jets d’eau » on kit2d (no three.js)',
  },
  'skate-park': {
    dir: 'kit2d/lesson',
    lessonFn: 'storyLesson',
    story: true,
    comment: 'the FLAT world « L’ouverture du skatepark » on kit2d (no three.js)',
  },
  'chocolate-workshop': {
    dir: 'kit2d/lesson',
    lessonFn: 'storyLesson',
    story: true,
    comment: 'the FLAT world « La chocolaterie » on kit2d (no three.js)',
  },
  'sailing-base': {
    dir: 'kit2d/lesson',
    lessonFn: 'storyLesson',
    story: true,
    comment: 'the FLAT world « La base nautique » on kit2d (no three.js)',
  },
  'agility-club': {
    dir: 'kit2d/lesson',
    lessonFn: 'storyLesson',
    story: true,
    comment: 'the FLAT world « Le club d’agility » on kit2d (no three.js)',
  },
  'reuse-workshop': {
    dir: 'kit2d/lesson',
    lessonFn: 'storyLesson',
    story: true,
    comment: 'the FLAT world « La recyclerie du quartier » on kit2d (no three.js)',
  },
  'water-service': {
    dir: 'kit2d/lesson',
    lessonFn: 'storyLesson',
    story: true,
    comment: 'the FLAT world « Le service des eaux » on kit2d (no three.js)',
  },
  'preau-site': {
    dir: 'kit2d/lesson',
    lessonFn: 'storyLesson',
    story: true,
    comment: 'the FLAT world « Le chantier du préau » on kit2d (no three.js)',
  },
  'fire-cadets': {
    dir: 'kit2d/lesson',
    lessonFn: 'storyLesson',
    story: true,
    comment: 'the FLAT world « Les jeunes sapeurs-pompiers » on kit2d (no three.js)',
  },
  'pen-pal-globe': {
    dir: 'kit2d/lesson',
    lessonFn: 'storyLesson',
    story: true,
    comment: 'the FLAT world « Le globe des correspondants » on kit2d (no three.js)',
  },
  'school-chime': {
    dir: 'kit2d/lesson',
    lessonFn: 'storyLesson',
    story: true,
    comment: 'the FLAT world « La nouvelle sonnerie » on kit2d (no three.js)',
  },
  'aquarium-backstage': {
    dir: 'kit2d/lesson',
    lessonFn: 'storyLesson',
    story: true,
    comment: 'the FLAT world « Les coulisses de l’aquarium » on kit2d (no three.js)',
  },
  'paper-mill': {
    dir: 'kit2d/lesson',
    lessonFn: 'storyLesson',
    story: true,
    comment: 'the FLAT world « Le moulin à papier » on kit2d (no three.js)',
  },
  'fun-fair': {
    dir: 'kit2d/lesson',
    lessonFn: 'storyLesson',
    story: true,
    comment: 'the FLAT world « La fête foraine » on kit2d (no three.js)',
  },
  'shadow-light': {
    dir: 'kit2d/lesson',
    lessonFn: 'storyLesson',
    story: true,
    comment: 'the FLAT world « Ombres et lumière » on kit2d (no three.js)',
  },
  'park-model': {
    dir: 'kit2d/lesson',
    lessonFn: 'storyLesson',
    story: true,
    comment: 'the FLAT world « La maquette du parc » on kit2d (no three.js)',
  },
  'marking-robot': {
    dir: 'kit2d/lesson',
    lessonFn: 'storyLesson',
    story: true,
    comment: 'the FLAT world « Le robot traceur » on kit2d (no three.js)',
  },
  'tile-workshop': {
    dir: 'kit2d/lesson',
    lessonFn: 'storyLesson',
    story: true,
    comment: 'the FLAT world « Les carreaux de ciment » on kit2d (no three.js)',
  },
  'soap-workshop': {
    dir: 'kit2d/lesson',
    lessonFn: 'storyLesson',
    story: true,
    comment: 'the FLAT world « La savonnerie » on kit2d (no three.js)',
  },
  'dip-dye': {
    dir: 'kit2d/lesson',
    lessonFn: 'storyLesson',
    story: true,
    comment: 'the FLAT world « Le totem au trempé » on kit2d (no three.js)',
  },
  'soapbox-race': {
    dir: 'kit2d/lesson',
    lessonFn: 'storyLesson',
    story: true,
    comment: 'the FLAT world « La course de caisses à savon » on kit2d (no three.js)',
  },
  'tennis-club': {
    dir: 'kit2d/lesson',
    lessonFn: 'storyLesson',
    story: true,
    comment: 'the FLAT world « Le club de tennis » on kit2d (no three.js)',
  },
  'game-jam': {
    dir: 'kit2d/lesson',
    lessonFn: 'storyLesson',
    story: true,
    comment: 'the FLAT world « La game jam » on kit2d (no three.js)',
  },
  'moving-day': {
    dir: 'kit2d/lesson',
    lessonFn: 'storyLesson',
    story: true,
    comment: 'the FLAT world « Le jour du déménagement » on kit2d (no three.js)',
  },
};
const words = (code) => code.split('-').filter(Boolean);
const pascal = (code) =>
  words(code)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join('');
const camel = (code) => pascal(code)[0].toLowerCase() + pascal(code).slice(1);
const two = (n) => String(n).padStart(2, '0');

/** What is missing in the `flat` part → [sentences]; [] when the glue can be written. */
export function glueErrors(spec, lesson) {
  const e = [];
  const f = spec.flat;
  const need = (ok, what) => ok || e.push(what);
  if (!f) return ['flat: the part that describes the flat lesson (scripts/lib/lessonGlue.mjs)'];
  need(WORLDS[f.world], `flat.world: one of ${Object.keys(WORLDS).join(', ')}`);
  for (const k of ['worldName', 'emoji', 'description']) need(f[k], `flat.${k}`);
  need(!f.keep, 'flat.keep: a lesson has ONE world — nothing is kept behind `?monde=<word>` (founder, 2026-12-10)');
  need(Number.isInteger(f.minutes), 'flat.minutes: the lesson’s estimated duration');
  need(f.modules?.warm?.desc, 'flat.modules.warm.desc');
  for (const k of spec.keys) {
    need(f.modules?.[k.id]?.slug && f.modules?.[k.id]?.desc, `flat.modules.${k.id}: slug, desc`);
    need(/^P\d+$/.test(k.point ?? ''), `key ${k.id}: point (« P1 ») — one savoir-faire per key`);
  }
  need(f.modules?.fiche?.desc && f.modules?.problem?.desc, 'flat.modules.fiche.desc, flat.modules.problem.desc');
  const points = (lesson?.pointsToLearn ?? []).map((_, i) => `P${i + 1}`);
  const proved = new Set(spec.keys.map((k) => k.point));
  for (const p of points) need(proved.has(p), `the learning point ${p} is proved by no key`);
  const pr = f.practice;
  need(pr?.nodes?.length === spec.keys.length, 'flat.practice.nodes: one per key, in the keys’ order');
  for (const n of pr?.nodes ?? []) {
    need(
      spec.keys.some((k) => k.id === n.key),
      `flat.practice: « ${n.key} » is not a key`,
    );
    need(
      n.levels?.length >= 1 && n.names?.length === n.levels?.length,
      `flat.practice.${n.key}: levels and their names`,
    );
  }
  need(pr?.summary?.levels?.length >= 1 && pr?.summary?.title, 'flat.practice.summary: levels, names, title, text');
  return e;
}

const header = (what) => `/**
 * ${HEADER} — edit \`lesson.blueprint.mjs\` (its \`flat\` part), never this file.
 * ${what}
 */`;

/**
 * `has.board`: the lesson's `board/script.js` AND `board/memo.js` are on disk (the caller looks) — then the pack names
 * them (`board: { script, memo }`, CLASS_SESSION.md); without both, the pack has no `board` and the teacher keeps his card.
 */
export function glueFiles(spec, info, lesson, has = {}) {
  const f = spec.flat;
  const W = WORLDS[f.world];
  const code = spec.id;
  const base = `/courses/${info.level}/${info.grade}/${info.chapterId}/${code}`;
  const lp = (p) => `${info.grade}_${code}_${p}`;
  const n = spec.keys.length;
  const COLORS = ['indigo', 'violet', 'emerald', 'sky'];

  // ── lesson.config.js ──
  const modules = [
    {
      id: '00',
      number: 0,
      slug: f.modules.warm.slug ?? 'echauffement',
      title: f.modules.warm.title ?? 'Échauffement',
      desc: f.modules.warm.desc,
      stage: 'prerequisite_check',
      color: 'teal',
      style: 'diagnostic',
      estimatedMin: 5,
      difficulty: 1,
      actionText: f.modules.warm.action ?? 'Je vérifie mes acquis',
    },
    ...spec.keys.map((k, i) => ({
      id: two(i + 1),
      number: i + 1,
      slug: f.modules[k.id].slug,
      title: f.modules[k.id].title ?? k.card.title,
      desc: f.modules[k.id].desc,
      stage: i === 0 ? 'trigger' : 'discovery',
      teachesLearningPointIds: [lp(k.point)],
      color: COLORS[i % COLORS.length],
      style: 'featured',
      estimatedMin: f.modules[k.id].minutes ?? 12,
      difficulty: Math.min(4, i + 2),
      actionText: f.modules[k.id].action ?? 'Je forge la clé',
    })),
    {
      id: two(n + 1),
      number: n + 1,
      slug: 'la-fiche',
      title: 'La fiche',
      desc: f.modules.fiche.desc,
      stage: 'formalization',
      color: 'amber',
      style: 'featured',
      estimatedMin: 4,
      difficulty: 1,
      actionText: 'Je relis ma fiche',
    },
    {
      id: two(n + 2),
      number: n + 2,
      slug: 'defi-brevet',
      title: 'Problème de la leçon',
      desc: f.modules.problem.desc,
      stage: 'practice_lab',
      track: 'problem',
      teachesLearningPointIds: spec.keys.slice(-2).map((k) => lp(k.point)),
      color: 'amber',
      style: 'featured',
      estimatedMin: 8,
      difficulty: 3,
      actionText: 'Je résous le problème',
    },
    {
      id: two(n + 3),
      number: n + 3,
      slug: 'evaluation',
      title: 'Évaluation',
      desc: f.modules.evaluation?.desc ?? 'Les savoir-faire de la leçon, sur des questions au format du brevet.',
      stage: 'evaluation',
      color: 'slate',
      style: 'boss',
      estimatedMin: 7,
      difficulty: 4,
      actionText: 'Je passe l’évaluation',
    },
  ];
  const moduleJs = (mod) =>
    `{ ${Object.entries(mod)
      .map(([k, v]) => (k === 'slug' ? `slug: ${js(v)}, path: \`\${LESSON_BASE_PATH}/${v}\`` : `${k}: ${js(v)}`))
      .join(', ')} }`;
  const config = `${header(`${info.grade} — « ${info.title} » (unit « ${info.unitTitle} »): a v2 lesson played in the FLAT world « ${f.worldName} »
 * (\`${f.world}\`, no three.js; \`lesson.pack.js\`, \`world/\`). It has NO module page: the \`modules\` below are DATA — their ids and
 * numbers are how progress is stored (a step of the yard that names a module marks it when its star is earned:
 * \`world/yard.js › step.module\`), every report reads them, and their addresses redirect to the lesson's home.`)}
export const LESSON_BASE_PATH = ${js(base)};

export const LESSON_CONFIG = {
  id: ${js(code)},
  kind: 'lesson',
  unit: ${js(info.unitId)},
  unitTitle: ${js(info.unitTitle)},
  sequentialUnlock: true,
  title: ${js(info.title)},
  description: ${js(f.description)},
  level: ${js(info.level)},
  grade: ${js(info.grade)},
  chapter: ${js(info.chapterId)},
  chapterTitle: ${js(info.chapterTitle)},
  passingScore: 3,
  masteryThreshold: 0.8,
  emoji: ${js(f.emoji)},
  estimatedDurationMin: ${f.minutes},
  skills: ${js(lesson.pointsToLearn)},
  teachingScope: { include: ${js(f.include ?? lesson.pointsToLearn)}, exclude: ${js(f.exclude ?? [])} },
  knowledgeMap: false,
  priorKnowledge: [],
  resources: [],
  modules: [
    ${modules.map(moduleJs).join(',\n    ')},
  ],
};
`;

  // ── index.jsx, routes.jsx, lesson.pack.js ──
  const index = `// ${HEADER}.
import LessonIndex from '../../../../../common/components/LessonIndex';
import { LESSON_CONFIG, LESSON_BASE_PATH } from './lesson.config';

export default function ${pascal(code)}Index() {
  return <LessonIndex config={LESSON_CONFIG} basePath={LESSON_BASE_PATH} />;
}
`;
  const routes = `// ${HEADER}.
import { LESSON_CONFIG, LESSON_BASE_PATH } from './lesson.config';
import { buildLessonRoutes } from '../../../../../common/lessonRoutes';

// A v2 lesson (docs/architecture/LESSON_V2.md §2): its home is the student's home of the lesson, its world the flat
// world « ${f.worldName} »; it has no module page — its module addresses redirect to the home.
export default function ${camel(code)}Routes() {
  return buildLessonRoutes({
    config: LESSON_CONFIG,
    basePath: LESSON_BASE_PATH,
    loadIndex: () => import('./index.jsx'),
  });
}
`;
  const pack = `${header(`THE PACK of the lesson — the ONE place where it says what it gives the platform beyond its modules
 * (docs/architecture/LESSON_V2.md §1). A data module: no static import (Node reads it).`)}
export const LESSON_PACK = {
  id: ${js(code)},
  // PAUSED (owner, 2026-11-18): phones are not built for now
  phone: false,
  // ${W.comment}, played with this lesson's yard
  world: { id: ${js(f.world)}, content: () => import('./world').then((m) => m.lesson) },
  // its world's content carries the kit's « Espace d’entraînement » (world/practice.js): the door is on its home
  training: true,
  // the lesson's knowledge sheets (world/knowledge.js): « Fiche de connaissances », the unit's summary, the exam coach
  knowledge: () => import('./world/knowledge.js').then((m) => m.LESSON_KNOWLEDGE),
  coach: ${js(coachOf(spec))},
  // the lesson's revision page (docs/architecture/REVISION_PAGE.md §2)
  revision: () => import('./revision.js').then((m) => m.REVISION),${
    has.board
      ? `
  // the lesson on the class board and its written memo (docs/architecture/CLASS_SESSION.md)
  board: {
    script: () => import('./board/script.js').then((m) => m.SCRIPT),
    memo: () => import('./board/memo.js').then((m) => m.MEMO),
  },`
      : ''
  }
};
`;

  // ── world/evidence.js ──
  const evidence = `${header(`The EVIDENCE of lesson \`${code}\` — PURE: the savoir-faire each key proves. Which answers count (a written answer,
 * first try, no help, never the « Démo ») is the yard's and the kit's rule; the CLAIM each written answer makes is built
 * in \`world/yard.js\` with the world's claim builders (\`gameworld/${W.road ? 'tunable' : 'vault'}/rules.js\`).`)}
import { createEvidence } from '../../../../../../common/gameworld/kit/evidence';

/** The savoir-faire each key proves (the codes of the lesson's learning points). */
const POINTS = { ${spec.keys.map((k) => `${js(k.id)}: ${js(k.point)}`).join(', ')} };
export const evidence = createEvidence({ grade: ${js(info.grade)}, points: POINTS });
`;

  // ── world/practice.js ──
  const pr = f.practice;
  const lvl = (l) =>
    `lvl(${l[0]}, ${l
      .slice(1)
      .map((x) => jsFr(x))
      .join(', ')})`;
  const keyed = (key, levels) =>
    levels.map((l) => [l[0], ...l.slice(1).map((k) => (Array.isArray(k) ? k : [k, { key }]))]);
  const pos = { root: [50, 7] };
  pr.nodes.forEach((nd, i) => {
    pos[nd.key] = [n === 1 ? 50 : Math.round(16 + (i * 68) / (n - 1)), i % 2 ? 54 : 32];
  });
  const edges = [
    ['root', pr.nodes[0].key, pr.nodes[0].edge ?? null],
    ...pr.nodes.slice(1).map((nd, i) => [pr.nodes[i].key, nd.key, nd.edge ?? null]),
    [pr.nodes.at(-1).key, 'SUMMARY', pr.summary.edge ?? null],
  ];
  const practice = `${header(`« Espace d’entraînement » of lesson \`${code}\` — the CONTENT of its two practice spaces (PURE):
 *   « Espace jeu »     its practice LADDER (\`kit/ladder.js\`): one node per key and the summary node. A level is a run of
 *                      Zéro: one question, three answers on three pallets, one right — the waves are the lesson's own
 *                      (\`world/waves.js › GENERATORS\`).
 *   « Espace brevet »  the ladder of exam sittings served from the lesson's EXERCISE BANK, as it is (\`kit/bankSitting.js\`).`)}
import { createJourney } from '../../../../../../common/gameworld/kit/journey';
import { createLadder, SUMMARY } from '../../../../../../common/gameworld/kit/ladder';
import { BANK_LEVELS, createBankSittings } from '../../../../../../common/gameworld/kit/bankSitting';
import { GENERATORS, isRight } from './waves';

const lvl = (speed, ...kinds) => ({ speed, mix: kinds });
export const PRACTICE_NODES = [
  ${pr.nodes.map((nd) => `{ id: ${jsFr(nd.key)}, levels: [${keyed(nd.key, nd.levels).map(lvl).join(', ')}] }`).join(',\n  ')},
  { id: SUMMARY, levels: [${pr.summary.levels.map(lvl).join(', ')}] },
];
export const ladder = createLadder({ nodes: PRACTICE_NODES, generators: GENERATORS, isRight });

export const LEVEL_NAMES = {
  ${pr.nodes.map((nd) => `${jsFr(nd.key)}: ${jsFr(nd.names)}`).join(',\n  ')},
  [SUMMARY]: ${jsFr(pr.summary.names)},
};
export const SUMMARY_NODE = { icon: '🏆', title: ${jsFr(pr.summary.title)}, text: ${jsFr(pr.summary.text)} };
export const PRACTICE_MAP = {
  root: ${jsFr(f.worldName)},
  positions: { ${Object.entries(pos)
    .map(([k, v]) => `${jsFr(k)}: ${jsFr(v)}`)
    .join(', ')}, [SUMMARY]: [50, 82] },
  edges: [${edges.map(([a, b, l]) => `[${jsFr(a)}, ${b === 'SUMMARY' ? 'SUMMARY' : jsFr(b)}, ${l === null ? 'null' : jsFr(l)}]`).join(', ')}],
};
/** One sentence to keep per key (the tablet of the rule). */
export const NOTES = ${jsFr(pr.notes ?? {})};

/** How many sheets each sitting of « Espace brevet » holds, level by level. */
const SHEETS = ${jsFr(pr.sheets ?? [4, 4, 4, 3, 3])};
export const LEVELS = BANK_LEVELS.map((l, i) => ({ ...l, sheets: SHEETS[i] }));
export const sittings = createBankSittings({ lesson: ${jsFr(code)}, levels: LEVELS });
export const makeJourney = (stages) =>
  createJourney({ keys: ${jsFr(spec.keys.map((k) => k.id))}, ladder, levels: LEVELS, stages, cards: 0 });
`;

  // ── world/index.js ──
  const world = `${header(`THE CONTENT of lesson \`${code}\` for its flat world « ${f.worldName} » (\`${f.world}\`): its yard (\`yard.js\` — the
 * steps, their rounds, their numbers and words), its evidence, its training space and its knowledge sheets, turned into
 * what the platform reads of any lesson's world content. Named in the lesson's pack (\`lesson.pack.js\`).`)}
import { ${W.lessonFn} } from '../../../../../../common/gameworld/${W.dir}';
import { evidence } from './evidence';
import { CARDS, KNOWLEDGE } from './knowledge';
${W.express ? "import { EXPRESS } from './express';\n" : ''}${W.road ? "import { ROAD } from './places';\n" : ''}import * as practice from './practice';
${W.story ? "import { STORY } from './story';\n" : ''}import { YARD } from './yard';

export const lesson = ${W.lessonFn}({
${W.road ? '  road: ROAD,\n' : ''}${W.express ? '  express: EXPRESS,\n' : ''}${W.story ? '  story: STORY,\n' : ''}  yard: YARD,
  evidence,
  text: { title: ${jsFr(info.title)}, subtitle: ${jsFr(f.worldName)} },
  practice,
  cards: CARDS,
  knowledge: KNOWLEDGE,
  notes: practice.NOTES,
});
`;
  return [
    { path: 'index.jsx', text: index },
    { path: 'routes.jsx', text: routes },
    { path: 'lesson.pack.js', text: pack },
    { path: 'lesson.config.js', text: config },
    { path: 'world/evidence.js', text: evidence },
    { path: 'world/practice.js', text: practice },
    { path: 'world/index.js', text: world },
  ];
}
