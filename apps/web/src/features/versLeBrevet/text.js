/**
 * « Vers le brevet » — PROTOTYPE: the sentences of the interface. Plain French, « tu », no slang
 * (docs/reports/VERS_LE_BREVET_PLAN.md §3). Written with ordinary spaces; `fr` sets the French ones.
 */

/** A narrow no-break space before ; ! ?, a no-break space before : and inside « » (FRENCH_LANGUAGE_CONTRACT.md). */
export const fr = (s) =>
  s
    .replace(/ ([;!?])/g, ' $1')
    .replace(/ :/g, ' :')
    .replace(/« /g, '« ')
    .replace(/ »/g, ' »');

/** Every sentence of an object (strings, lists, functions, nested objects) with its French spaces — a unit's own sentences use it too. */
export const frAll = (o) =>
  Object.fromEntries(
    Object.entries(o).map(([k, v]) => {
      if (typeof v === 'string') return [k, fr(v)];
      if (typeof v === 'function') return [k, (...args) => fr(v(...args))];
      if (Array.isArray(v)) return [k, v.map(fr)];
      return [k, frAll(v)];
    }),
  );

/** Small numbers in words, as a sentence says them. */
const NUMBER = [
  'zéro',
  'une',
  'deux',
  'trois',
  'quatre',
  'cinq',
  'six',
  'sept',
  'huit',
  'neuf',
  'dix',
  'onze',
  'douze',
];
const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1);

export const T = frAll({
  title: 'Vers le brevet',
  steps: ['La carte du chapitre', 'Exercices résolus', 'Quiz rapide'],
  points: 'points',
  soundOn: 'Son : oui',
  soundOff: 'Son : non',
  musicOn: 'Musique : oui',
  musicOff: 'Musique : non',
  dark: 'Sombre',
  light: 'Clair',
  theme: 'Thème',
  next: 'Suivant',
  home: 'Chapitre',

  // the two presentations
  mode: 'Présentation',
  modeScreens: 'Par écrans',
  modePage: 'En une page',
  pageTitle: 'Tout le chapitre',
  pageTop: 'Haut de page',
  lessonN: (n) => `Leçon ${n}`,
  linkFrom: (n, what) => `Vient de la leçon ${n} : ${what}`,

  // the map
  mapIntro: 'Voici tout le chapitre sur un écran. Touche une leçon : tu la revois en une minute.',
  mapAll: (n) => `Tu as revu les ${NUMBER[n] ?? n} leçons. Regarde maintenant deux exercices résolus.`,
  mapSeen: (n, of) => `${n} leçon${n > 1 ? 's' : ''} revue${n > 1 ? 's' : ''} sur ${of}`,
  mapThen: 'Ensuite : deux exercices résolus, puis un quiz rapide.',
  toSolved: 'Exercices résolus',
  backToMap: 'Retour à la carte',

  // a lesson
  idea: 'L’idée',
  rule: 'La règle',
  trap: 'Le piège',
  words: 'Les mots',
  wordHint: 'Touche un mot pour revoir ce qu’il veut dire.',
  yourTurn: 'À toi, en vingt secondes',

  // a manipulation that waits for its turn on the page (`lesson.oneAtATime`)
  play: 'Jouer',
  playOne: 'Une seule manipulation joue à la fois : en ouvrir une ferme l’autre.',

  // the solved exercises
  solvedCount: (i, n) => `Exercice résolu ${i} sur ${n}`,
  copy: 'La copie',
  nextLine: 'Ligne suivante',
  nextExercise: 'Exercice suivant',
  toQuiz: 'Quiz rapide',
  solvedIntro: 'Lis l’énoncé, puis fais apparaître la copie ligne par ligne.',
  solvedPick: 'Lis l’énoncé. À chaque ligne, choisis la suite : tu relis en cherchant.',

  // the quiz
  quizCount: (i, n) => `Question ${i} sur ${n}`,
  quizIntro: (n) => `${cap(NUMBER[n] ?? String(n))} questions, une réponse à toucher. La raison arrive tout de suite.`,
  quizRight: ['Bien vu !', 'Exact !', 'C’est ça !'],
  quizWrong: 'Pas cette fois. Lis la raison.',
  quizSee: 'Voir le résultat',
  quizScore: (ok, n) => `${ok} bonne${ok > 1 ? 's' : ''} réponse${ok > 1 ? 's' : ''} sur ${n}`,
  quizAll: 'Tout le chapitre est en place.',
  quizReview: 'À revoir sur la carte :',
  quizEnd: 'Un tampon de plus dans ton carnet du brevet.',
  again: 'Refaire le quiz',
  toMap: 'Revoir la carte',
  summary: 'Résumé du chapitre',
});
