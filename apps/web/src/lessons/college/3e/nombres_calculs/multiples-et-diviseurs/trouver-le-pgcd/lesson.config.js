/**
 * 3e — « Trouver le PGCD de deux nombres » (lesson 2 of the chapter « Multiples et diviseurs », programme item
 * `3e.m1.r07`). A v2 lesson: since 2026-12-11 the student plays it in its own flat world « L’atelier des nichoirs »
 * (`nest-boxes`, kit2d; `lesson.pack.js`, `world/`), built from the French net's learning points
 * (`npm run lesson:brief -- trouver-le-pgcd`) and the design `docs/reports/DESIGN_2D_TROUVER_LE_PGCD.md`. It has NO
 * module page: the `modules` below are DATA — their ids and numbers are how progress is stored (the world marks them;
 * `world/keys.js › MODULE_KEYS` says which keys each one needs), every report reads them, and their addresses redirect
 * to the lesson's home.
 * DRAFT (`.draft`): renamed `lesson.config.js` by `npm run lesson:assemble`.
 */
export const LESSON_BASE_PATH = '/courses/college/3e/nombres_calculs/trouver-le-pgcd';

export const LESSON_CONFIG = {
  id: 'trouver-le-pgcd',
  kind: 'lesson',
  unit: 'multiples-et-diviseurs',
  unitTitle: 'Multiples et diviseurs',
  sequentialUnlock: true,
  title: 'Trouver le PGCD de deux nombres',
  description:
    'Lister les diviseurs communs de deux nombres et reconnaître le plus grand, leur PGCD ; le lire sur deux décompositions en facteurs premiers ; le trouver avec l’algorithme d’Euclide ; et s’en servir pour partager en lots identiques.',
  level: 'college',
  grade: '3e',
  chapter: 'nombres_calculs',
  chapterTitle: 'Nombres et calculs',
  passingScore: 4,
  masteryThreshold: 0.8,
  emoji: '🤝',
  estimatedDurationMin: 60,
  skills: [
    'Lister les diviseurs communs de deux entiers et reconnaître le plus grand d’entre eux, leur PGCD',
    'Trouver le PGCD de deux entiers à partir de leurs décompositions en facteurs premiers',
    'Trouver le PGCD de deux entiers avec l’algorithme d’Euclide',
    'Reconnaître qu’un partage en lots identiques revient à chercher un diviseur commun, et que le plus de lots est le PGCD',
  ],
  teachingScope: {
    include: [
      'Les diviseurs communs de deux entiers, le plus grand d’entre eux et la notation PGCD(a ; b)',
      'Le PGCD lu sur deux décompositions : les facteurs premiers communs, chacun avec le plus petit exposant',
      'L’algorithme d’Euclide : les divisions enchaînées jusqu’au reste 0, le dernier reste qui n’est pas 0',
      'Le partage en lots identiques : le plus grand nombre de lots et ce que contient chacun',
    ],
    exclude: [
      'L’algorithme des soustractions successives (non enseigné en France)',
      'Les diviseurs communs comme diviseurs du PGCD (aucun savoir-faire du programme)',
      'Les fractions irréductibles (leçon suivante du chapitre) et le PPCM (leçon des engrenages)',
    ],
  },
  // The lesson's progressive map is the world's « carte des connaissances »: the `KNOWLEDGE_GRAPH` of the knowledge its
  // pack declares (`lesson.pack.js › knowledge`) — the only one (LESSON_V2.md §2).
  knowledgeMap: true,
  knowledgeMapMode: 'progressive',
  // lesson 1 of the chapter: decomposing (its keys are the tools of K3 and of the spreadsheet bench)
  priorKnowledge: ['decomposer-en-facteurs-premiers'],
  resources: [],
  modules: [
    {
      id: '00',
      number: 0,
      slug: 'echauffement',
      path: `${LESSON_BASE_PATH}/echauffement`,
      title: 'Échauffement',
      desc: 'Ce qu’il faut avant la leçon, mesuré par l’échauffement : diviseurs, division euclidienne, décomposition.',
      stage: 'prerequisite_check',
      color: 'teal',
      style: 'diagnostic',
      estimatedMin: 6,
      difficulty: 1,
      actionText: 'Je vérifie mes acquis',
    },
    {
      id: '01',
      number: 1,
      slug: 'diviseurs-communs',
      path: `${LESSON_BASE_PATH}/diviseurs-communs`,
      title: 'Diviseurs communs et PGCD',
      desc: 'Deux tasseaux coupés en morceaux de même longueur, sans chute : toutes les longueurs, puis la plus grande.',
      stage: 'trigger',
      teachesLearningPointIds: ['3e_trouver-le-pgcd_P1'],
      color: 'indigo',
      style: 'featured',
      estimatedMin: 12,
      difficulty: 2,
      actionText: 'Je règle la scie',
    },
    {
      id: '02',
      number: 2,
      slug: 'lots-identiques',
      path: `${LESSON_BASE_PATH}/lots-identiques`,
      title: 'Partager en lots identiques',
      desc: 'Des vis et des crochets en sachets identiques, sans qu’il reste une pièce : le plus de sachets possible.',
      stage: 'discovery',
      teachesLearningPointIds: ['3e_trouver-le-pgcd_P4'],
      color: 'violet',
      style: 'featured',
      estimatedMin: 8,
      difficulty: 2,
      actionText: 'Je remplis les sachets',
    },
    {
      id: '03',
      number: 3,
      slug: 'par-les-facteurs-premiers',
      path: `${LESSON_BASE_PATH}/par-les-facteurs-premiers`,
      title: 'Le PGCD par les facteurs premiers',
      desc: 'Les étiquettes de deux cartons en facteurs premiers : les paires communes, au plus petit exposant.',
      stage: 'discovery',
      teachesLearningPointIds: ['3e_trouver-le-pgcd_P2'],
      color: 'emerald',
      style: 'featured',
      estimatedMin: 12,
      difficulty: 3,
      actionText: 'Je lis les décompositions',
    },
    {
      id: '04',
      number: 4,
      slug: 'algorithme-d-euclide',
      path: `${LESSON_BASE_PATH}/algorithme-d-euclide`,
      title: 'L’algorithme d’Euclide',
      desc: 'Un panneau découpé en plus grands carrés, encore et encore : des divisions enchaînées jusqu’au reste 0.',
      stage: 'practice_lab',
      teachesLearningPointIds: ['3e_trouver-le-pgcd_P3'],
      color: 'amber',
      style: 'featured',
      estimatedMin: 12,
      difficulty: 3,
      actionText: 'J’enchaîne les divisions',
    },
    // The lesson's problem (track: 'problem'): it counts in completion, never in mastery — the last round's brevet copy
    // (the opening question proved): the roofs cut from a panel of 105 cm by 75 cm. Its slug is DATA, kept.
    {
      id: '05',
      number: 5,
      slug: 'la-jetee-du-phare',
      path: `${LESSON_BASE_PATH}/la-jetee-du-phare`,
      title: 'Problème de la leçon',
      desc: 'Les toits des nichoirs : les plus grands carrés identiques dans un panneau de 105 cm sur 75 cm.',
      stage: 'practice_lab',
      track: 'problem',
      teachesLearningPointIds: ['3e_trouver-le-pgcd_P1', '3e_trouver-le-pgcd_P3'],
      color: 'amber',
      style: 'featured',
      estimatedMin: 6,
      difficulty: 3,
      actionText: 'Je résous le problème',
    },
    {
      id: '06',
      number: 6,
      slug: 'evaluation',
      path: `${LESSON_BASE_PATH}/evaluation`,
      title: 'Évaluation',
      desc: 'Les savoir-faire de la leçon, sur des questions au format du brevet.',
      stage: 'evaluation',
      color: 'slate',
      style: 'boss',
      estimatedMin: 8,
      difficulty: 4,
      actionText: 'Je passe l’évaluation',
    },
  ],
};
