/**
 * 3e — « Décomposer un nombre en facteurs premiers » (lesson 1 of the chapter « Multiples et diviseurs », programme item
 * `3e.m1.r05`). A v2 lesson: since 2026-12-11 the student plays it in its own flat world « La récolte du rucher »
 * (`honey-harvest`, kit2d — `lesson.pack.js`, `world/`), built from the French net's learning points
 * (`npm run lesson:brief -- decomposer-en-facteurs-premiers`) and the design
 * `docs/reports/DESIGN_2D_DECOMPOSER_EN_FACTEURS_PREMIERS.md`; the unit's 3D world « L’archipel des diviseurs » stays for
 * the chapter's three other lessons. It has NO module page: the `modules` below are DATA — their ids and numbers are how
 * progress is stored (the world marks them: module n when its n-th place is done, `world/story.js › places[].module`;
 * `world/keys.js › MODULE_KEYS` says which keys each one needs), every report reads them, and their addresses redirect
 * to the lesson's home.
 */
export const LESSON_BASE_PATH = '/courses/college/3e/nombres_calculs/decomposer-en-facteurs-premiers';

export const LESSON_CONFIG = {
  id: 'decomposer-en-facteurs-premiers',
  kind: 'lesson',
  unit: 'multiples-et-diviseurs',
  unitTitle: 'Multiples et diviseurs',
  sequentialUnlock: true,
  title: 'Décomposer un nombre en facteurs premiers',
  description:
    'Décomposer un nombre entier en produit de facteurs premiers en divisant par 2, 3, 5, 7… dans l’ordre, l’écrire avec des puissances, savoir quand un quotient est premier, et confier les grands nombres à un tableur ou à un programme.',
  level: 'college',
  grade: '3e',
  chapter: 'nombres_calculs',
  chapterTitle: 'Nombres et calculs',
  passingScore: 4,
  masteryThreshold: 0.8,
  emoji: '🪜',
  estimatedDurationMin: 60,
  skills: [
    'Décomposer un nombre entier en produit de facteurs premiers en divisant par 2, 3, 5, 7… dans l’ordre',
    'Écrire une décomposition en facteurs premiers avec des puissances',
    'Savoir quand s’arrêter pour dire qu’un nombre est premier',
    'Décomposer un grand nombre à l’aide d’un tableur ou d’un programme qui teste les diviseurs',
  ],
  teachingScope: {
    include: [
      'La décomposition par divisions successives par le plus petit nombre premier',
      'L’écriture avec des puissances et sa lecture (diviseurs, quotient)',
      'Le test des diviseurs premiers dont le carré ne dépasse pas le nombre',
      'Le tableur et le programme qui testent les diviseurs',
    ],
    exclude: [
      'L’arbre de facteurs et l’unicité de la décomposition (hors des repères de 3e)',
      'Le PGCD et les fractions irréductibles (leçons suivantes du chapitre)',
      'Les critères de divisibilité comme règle à forger (vus en 5e et en 4e)',
    ],
  },
  // The lesson's progressive map is the world's « carte des connaissances »: the `KNOWLEDGE_GRAPH` of the knowledge its
  // pack declares (`lesson.pack.js › knowledge`) — the only one (LESSON_V2.md §2).
  knowledgeMap: true,
  knowledgeMapMode: 'progressive',
  // no lesson of 4e exists yet: nothing it assumes is the knowledge of an earlier lesson of this platform
  priorKnowledge: [],
  resources: [],
  modules: [
    {
      id: '00',
      number: 0,
      slug: 'echauffement',
      path: `${LESSON_BASE_PATH}/echauffement`,
      title: 'Échauffement',
      desc: 'Ce qu’il faut avant la leçon, mesuré par l’échauffement : diviseurs, nombres premiers, critères de divisibilité.',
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
      slug: 'diviser-dans-l-ordre',
      path: `${LESSON_BASE_PATH}/diviser-dans-l-ordre`,
      title: 'Diviser par 2, 3, 5, 7… dans l’ordre',
      desc: 'L’atelier du rucher : un lot de pots partagé par 2, 3, 5, 7… dans l’ordre de l’étagère, jusqu’à un pot par part.',
      stage: 'trigger',
      teachesLearningPointIds: ['3e_decomposer-en-facteurs-premiers_P1'],
      color: 'indigo',
      style: 'featured',
      estimatedMin: 12,
      difficulty: 2,
      actionText: 'Je casse le nombre',
    },
    {
      id: '02',
      number: 2,
      slug: 'avec-des-puissances',
      path: `${LESSON_BASE_PATH}/avec-des-puissances`,
      title: 'Écrire avec des puissances',
      desc: 'L’étiqueteuse : les étiquettes égales s’empilent, l’exposant les compte, et un carton se lit sans l’ouvrir.',
      stage: 'discovery',
      teachesLearningPointIds: ['3e_decomposer-en-facteurs-premiers_P1', '3e_decomposer-en-facteurs-premiers_P2'],
      color: 'violet',
      style: 'featured',
      estimatedMin: 10,
      difficulty: 2,
      actionText: 'J’écris plus court',
    },
    {
      id: '03',
      number: 3,
      slug: 'savoir-s-arreter',
      path: `${LESSON_BASE_PATH}/savoir-s-arreter`,
      title: 'Savoir quand un nombre est premier',
      desc: 'L’étal de la fête : des pots en rangées pleines, et la ligne du carré qui dit jusqu’où essayer.',
      stage: 'discovery',
      teachesLearningPointIds: ['3e_decomposer-en-facteurs-premiers_P1'],
      color: 'emerald',
      style: 'featured',
      estimatedMin: 10,
      difficulty: 3,
      actionText: 'Je sais où m’arrêter',
    },
    {
      id: '04',
      number: 4,
      slug: 'grands-nombres',
      path: `${LESSON_BASE_PATH}/grands-nombres`,
      title: 'Les grands nombres avec un outil',
      desc: 'Le bureau de la coopérative : un tableur ou un programme calcule les restes ; on lit le premier 0, on divise, on recommence.',
      stage: 'practice_lab',
      teachesLearningPointIds: ['3e_decomposer-en-facteurs-premiers_P1', '3e_decomposer-en-facteurs-premiers_P3'],
      color: 'amber',
      style: 'featured',
      estimatedMin: 10,
      difficulty: 3,
      actionText: 'J’utilise le tableur',
    },
    // The lesson's problem (track: 'problem'): it counts in completion, never in mastery — the opening question of the
    // world, proved at the end as a brevet copy (world/story.js › hook.problem): which apiary's pots, 3 136 or 3 150,
    // make a full square (3 136 = 2⁶ × 7² = 56²). kit2d marks modules 0 to 4 only: no beat marks this one (as in
    // `histogramme`).
    {
      id: '05',
      number: 5,
      slug: 'dernier-pont',
      path: `${LESSON_BASE_PATH}/dernier-pont`,
      title: 'Problème de la leçon',
      desc: 'Le grand carré de la fête du miel : quel rucher peut former un carré plein de pots ?',
      stage: 'practice_lab',
      track: 'problem',
      teachesLearningPointIds: ['3e_decomposer-en-facteurs-premiers_P1', '3e_decomposer-en-facteurs-premiers_P2'],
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
