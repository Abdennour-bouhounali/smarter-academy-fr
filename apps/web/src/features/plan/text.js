/**
 * THE WORDS OF THE STUDY PLAN (the student's « tu »; FRENCH_LANGUAGE_CONTRACT.md §4: U+202F before ; ! ?, U+00A0 before
 * : and inside « »). One table for « Ton plan » and « Aujourd'hui ».
 */
const n = (k) => `${k} `;

/** A key draws its own icon: its words lose their « ▶ », « › », « ‹ » or « ✔ ». */
export const bare = (words) => words.replace(/\s*[▶›‹✔]\s*/g, '');

export const T = {
  weekdays: ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'],
  months: ['Janv.', 'Févr.', 'Mars', 'Avril', 'Mai', 'Juin', 'Juil.', 'Août', 'Sept.', 'Oct.', 'Nov.', 'Déc.'],
  rel: {
    today: 'aujourd’hui',
    tomorrow: 'demain',
    yesterday: 'hier',
    inDays: (k) => `dans ${n(k)}jours`,
    daysAgo: (k) => `il y a ${n(k)}jours`,
  },
  sessions: (done, total) => `${n(done)}séance${done > 1 ? 's' : ''} sur ${total}`,
  chip: { done: '✔ fait', missed: 'à rattraper', now: 'à quai', beforeTest: 'avant le contrôle' },
  why: {
    gap: 'Tu as buté sur ce chapitre : on reprend là.',
    test: (day) => `Contrôle ${day} : on s’y prépare d’abord.`,
    almost: 'Presque prêt : on consolide.',
    class: 'Ta classe en est là : on suit le cours.',
    not_measured: 'Pas encore mesuré : on regarde ensemble.',
    after_test: 'Ton contrôle est passé : on consolide ce chapitre.',
  },
  step: {
    lesson: 'La leçon-jeu, là où tu t’es arrêté',
    revision: 'L’essentiel du chapitre, à revoir',
    practice: (k) => `${n(k)}questions d’entraînement`,
    point: (k) => `Le point : ${n(k)}question${k > 1 ? 's' : ''} pour ta carte`,
    game: 'Un jeu, pour finir',
  },
  go: {
    revision: 'Revoir l’essentiel ▶',
    lesson: 'Jouer la leçon ▶',
    practice: 'M’entraîner ▶',
    point: 'Faire le point ▶',
    game: 'Jouer ▶',
  },
  crate: {
    lesson: () => 'La leçon-jeu',
    revision: () => 'L’essentiel',
    practice: (k) => `${n(k)}questions`,
    point: () => 'Le point',
    game: () => 'Un jeu',
  },
  bit: {
    lesson: () => 'la leçon-jeu',
    revision: () => 'l’essentiel du chapitre',
    practice: (k) => `${n(k)}questions`,
    point: () => 'le point',
    game: () => 'un jeu',
  },
  then: 'puis',
  summary: (min, list) => `${n(min)}minutes : ${list}.`,
  minutesOnly: (min) => `${n(min)}minutes.`,
  min: (k) => `${n(k)}min`,
  period: {
    catch_up: (k) => `Rattraper ${n(k)}chapitre${k > 1 ? 's' : ''}`,
    follow: () => 'Suivre ta classe, chapitre par chapitre',
    revise: () => 'Révisions et sujets de brevet',
  },
  result: { ok: 'réussi', retry: 'à revoir', unsure: 'pas sûr' },

  // the quay
  title: 'Ton plan',
  back: 'Aujourd’hui',
  atQuay: 'À quai aujourd’hui',
  atQuayN: (k) => `À quai aujourd’hui, séance ${k}`,
  todayKick: 'Aujourd’hui',
  howLong: 'Tu as combien de temps ?',
  start: 'Commencer ▶',
  week: (line) => `Cette semaine : ${line}`,
  weekOf: 'Tes séances de la semaine. Touche un jour pour voir ce qu’il contient ou pour le changer.',
  holds: (day, title) => `${day} : ${title}`,
  free: 'rien de prévu',
  oneSession: 'une séance',
  steps: 'Les étapes de la séance',
  nextDeps: 'Prochains départs',
  testAsk: 'J’ai un contrôle bientôt',
  testEveKick: 'Contrôle demain',
  moreTime: 'Plus ou moins de temps ?',
  boussoleLine: 'Pour savoir quoi travailler ensuite :',
  boussoleLink: 'Ma boussole ›',
  testSet: (day) => `✔ Contrôle ${day}`,
  testSetTitle: (title, day) => `Contrôle : ${title}, ${day}`,
  testHint: 'Tu dis le chapitre et le jour : le plan se range autour.',
  testOnHint: 'D’ici là, tes départs révisent ce chapitre.',
  toBrevet: 'D’ici le brevet',
  flag: 'Contrôle',
  span: (a, b) => (a === b ? a : `${a} à ${b}`),
  youAreHere: 'tu es ici',
  brevet: 'Le brevet',
  weeks: (k) => `${n(k)}semaines`,
  doneTitle: 'Séance faite !',
  doneToday: 'Tu as fini pour aujourd’hui.',
  doneMap: (title) => `${title} :`,
  doneOnMap: 'sur ta carte.',
  doneHome: 'C’est fait pour aujourd’hui ✔',
  nextDep: (words) => `Prochain départ : ${words}.`,
  nothingDue: 'D’ici là, rien n’est dû.',
  play: 'Jouer',
  freeLesson: 'Une leçon libre',
  missedTitle: (day) => `${day[0].toUpperCase()}${day.slice(1)} a sauté. Pas grave.`,
  missedBody: 'On la fait maintenant, ou on la décale ? Le plan se range tout seul.',
  missedNow: (min) => `Maintenant, ${n(min)}min ▶`,
  missedLater: (day) => `Plutôt ${day}`,
  restTitle: 'Rien n’est prévu aujourd’hui',
  restGo: (min) => `Une séance maintenant, ${n(min)}min ▶`,
  homeNotReadyTitle: 'Par quoi commencer ?',
  notReadyBody: 'Ma boussole : 10 minutes pour savoir quoi travailler.',
  notReadyGo: 'Faire ma boussole ▶',
  resume: 'Continuer',
  begin: 'Commencer',
  resumeLesson: 'Continuer ta leçon',
  beginLesson: 'Commencer ta leçon',
  openPlan: 'Voir ton plan ›',
  retry: 'Réessayer',

  // the session
  sessionOf: (k, total) => `Étape ${k} sur ${total}`,
  arrived: 'Arrivée',

  close: 'Fermer',

  // « Contrôle demain ? 15 minutes. » — the door /espace/controle (TestEvePage)
  eve: {
    askChapter: 'Ton contrôle porte sur quel chapitre ?',
    askWhen: 'C’est pour quand ?',
    soon: 'Bientôt',
    back: '‹ Un autre chapitre',
    when: {
      tomorrow: { label: 'Demain', line: '15 minutes maintenant, sur ce chapitre.' },
      soon: { label: 'Dans 2 ou 3 jours', line: 'Tes prochaines séances le révisent.' },
      next_week: { label: 'La semaine prochaine', line: 'Ton plan se range autour.' },
    },
    current: (title, day) => `Noté : ${title}, ${day}.`,
    cancel: 'Annuler ce contrôle',
    zeroChapter: 'Un contrôle ? On s’y met. Dis-moi le chapitre.',
    bag: ['L’essentiel', 'Des questions', 'Le point'],
    zeroWhen: (title) => `${title}. Et c’est pour quand ?`,
    error: 'Le serveur ne répond pas. On réessaie ?',
    homeCard: 'Contrôle demain ?',
    homeCardLine: '15 minutes ›',
    notReadyLink: 'Contrôle demain ? 15 minutes ›',
  },

  // after the test: ONE light question, his own
  feel: {
    ask: (title) => `Ton contrôle de ${title}, ça s’est passé comment ?`,
    good: 'Bien',
    medium: 'Moyen',
    bad: 'Pas terrible',
  },

  // what the parent sees
  parentLink: 'Ce que voit ton parent',
  parentTitle: 'Ce que voit ton parent',
  parentLead: 'Ton parent peut ouvrir cette liste. Il voit la question et le résultat, jamais ce que tu as tapé.',
  parentNone: 'Rien encore : la liste se remplit avec ta boussole et tes points.',

  // Zéro
  zero: {
    plan: 'Voilà ton plan. Chaque jour, je te dis quoi faire et quand tu as fini.',
    picked: 'Pour la décaler, touche un jour libre.',
    pickFree: 'Touche d’abord un jour de séance, puis un jour libre.',
    cannotMove: 'La séance d’aujourd’hui est commencée : elle reste là.',
    moved: 'C’est noté. Ta ligne a changé.',
    session: 'Une étape à la fois. Je t’attends ici.',
    done: (day) => `Bien joué ! Je garde ta place pour ${day}.`,
    doneNoNext: 'Bien joué ! Tu as fini pour aujourd’hui.',
    notReady: 'D’abord ta boussole : ensuite, je te dis quoi faire chaque jour.',
    error: 'Le serveur ne répond pas. On réessaie dans un instant.',
  },
};
