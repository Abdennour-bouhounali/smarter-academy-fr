/**
 * 3e — « Vers le brevet — La notion de fonction »: the LAST lesson of the chapter « La notion de fonction » (kind
 * `synthesis`). It is NOT a game world and it teaches no new rule: it is a RAPID REVISION of the whole unit (owner,
 * 2026-11-26) — the chapter on one screen, each lesson revised with a twenty-second manipulation, two solved exercises
 * and a quick quiz — drawn by `features/versLeBrevet` from `brevet.js` beside this file, in two presentations
 * (« Par écrans », « En une page »). Its ONE module below is DATA: how progress and reports name it.
 */
export const LESSON_BASE_PATH =
  '/courses/college/3e/organisation_gestion_donnees_fonctions/vers-le-brevet-la-notion-de-fonction';

export const LESSON_CONFIG = {
  id: 'vers-le-brevet-la-notion-de-fonction',
  kind: 'synthesis',
  unit: 'la-notion-de-fonction',
  unitTitle: 'La notion de fonction',
  sequentialUnlock: false,
  title: 'Vers le brevet — La notion de fonction',
  description:
    'Une révision rapide de tout le chapitre : les idées, les règles, les pièges et les mots des trois leçons, une manipulation de vingt secondes pour chacune, deux exercices résolus et un quiz.',
  level: 'college',
  grade: '3e',
  chapter: 'organisation_gestion_donnees_fonctions',
  chapterTitle: 'Organisation et gestion de données, fonctions',
  passingScore: 4,
  masteryThreshold: 0.8,
  emoji: '🎯',
  estimatedDurationMin: 20,
  skills: ['Résoudre un problème au format du brevet qui mobilise les capacités de l’unité « La notion de fonction »'],
  teachingScope: {
    include: ['Les règles, les pièges et le vocabulaire des trois leçons du chapitre, revus rapidement'],
    exclude: ['Toute règle nouvelle : cette leçon n’en enseigne aucune'],
  },
  priorKnowledge: ['notion-de-fonction', 'lire-une-fonction', 'antecedent-par-le-calcul'],
  resources: [],
  modules: [
    {
      id: '01',
      number: 1,
      slug: 'revision',
      path: `${LESSON_BASE_PATH}/revision`,
      title: 'Révision rapide du chapitre',
      desc: 'Les trois leçons revues, deux exercices résolus, un quiz.',
      stage: 'practice_lab',
      teachesLearningPointIds: ['3e_vers-le-brevet-la-notion-de-fonction_P1'],
      color: 'indigo',
      style: 'featured',
      estimatedMin: 20,
      difficulty: 2,
      actionText: 'Je révise le chapitre',
    },
  ],
};
