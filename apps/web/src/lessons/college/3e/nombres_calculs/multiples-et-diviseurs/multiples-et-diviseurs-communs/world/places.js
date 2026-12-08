/**
 * Lesson `multiples-et-diviseurs-communs` in « LE MONDE RÉGLABLE » (`tunable-world`, GAME_WORLD.md « Le monde réglable »
 * › `rhythm`): « Le fantôme » — the game made of « L’atelier des rendez-vous ». The ROAD of places Zéro rides through,
 * written by hand; every number a person asks or the world shows is COMPUTED by the kind (`tunable/rhythm/rhythm.js`)
 * from the numbers below (`places.test.js` checks each goal's value independently, and the banks' numbers).
 *   1 « L’arrêt de bus »   two buses on one clock: he plants his flag where they meet, launches, the ghosts of his
 *                           announcement stand at his flag; then every meeting (three flags); then ONE launch on numbers
 *                           too far to watch → 🗝 pilier-commun (P1). Earns the lists of multiples.
 *   2 « Les deux phares »  two lighthouses, flashes in seconds: numbers too big to wait for — the bricks (the prime
 *                           factors) arrive; one launch → 🗝 ppcm-facteurs (P2). Earns the bricks.
 *   3 « La station »       the tram and the shuttle: the meeting, then HE SETS the tram's rhythm so that both meet at the
 *                           world's gold flag; one launch → 🗝 traduire-rendez-vous (P3). Earns the sentence strip.
 *   4 « L’atelier des rubans »  the other side: two ribbons, a knife every d — the longest pieces that cut both (the
 *                           greatest common divisor), the same loop. No key.
 *   5 « Les trois gardiens » three keepers on duty every 2, 3, 5 days, all on day 1: the next day all three → 🗝
 *                           cinq-equipes (P3).
 *   6–7                     the written answers and the brevet problem (the kit's rounds), then the fiche.
 * The lesson object: the isles' content (`./index.js`, unchanged — its keys, tablets, trainer, sittings, knowledge) PLUS
 * this road, the isles world kept at `?monde=iles` and for the training space's levels (its ladder is the isles').
 */
import { lesson as isles } from './index';
import { brevet, fiche, written } from '../../../../../../common/gameworld/slabYard';
import { checkRoad } from '../../../../../../common/gameworld/tunable/lesson';
import { gcd, labelOf, lcmOf, tx } from '../../../../../../common/gameworld/tunable/rhythm/rhythm';
import { fr, frAll } from '../../../../../../common/gameworld/kit/authoring/numbers';
import { K } from './story';

const NB = ' '; // before : and units
const NN = ' '; // before ? ! ;
const h = (H, m = 0) => `${H}${NB}h${m ? `${NB}${String(m).padStart(2, '0')}` : ''}`;

// —— the numbers of each place: DATA only ——
export const BUS = {
  start: [8, 0],
  meet: [
    [6, 10],
    [8, 12],
    [6, 8],
    [9, 12],
    [10, 15],
  ],
  all: [
    [6, 9],
    [4, 10],
    [4, 6],
  ],
  once: [
    [12, 28],
    [14, 21],
    [9, 21],
  ],
};
export const BEACONS = {
  meet: [
    [66, 88],
    [56, 64],
  ],
  once: [
    [63, 81],
    [64, 72],
    [56, 98],
  ],
};
export const STATION = {
  start: [7, 30],
  meet: [
    [8, 14],
    [10, 12],
    [9, 15],
  ],
  set: [
    [6, 30],
    [8, 24],
    [4, 20],
  ],
  range: [2, 20],
  once: [
    [16, 24],
    [18, 27],
    [12, 21],
  ],
};
export const RIBBONS = {
  small: [
    [24, 36],
    [18, 30],
    [16, 40],
  ],
  big: [
    [84, 98],
    [63, 81],
    [56, 88],
  ],
};
export const KEEPERS = {
  meet: [
    [2, 3, 5],
    [2, 3, 7],
    [2, 5, 7],
  ],
  once: [
    [4, 6, 9],
    [2, 3, 11],
    [2, 5, 9],
  ],
};

/** The claim of a one-launch meeting: his flag T is the smallest common multiple of the numbers (`kit/claims.js › ppcm`). */
export const meetClaim =
  (key) =>
  ([a, b, ...more]) =>
  ([T]) => ({ key, claim: { kind: 'ppcm', a, b, ...(more.length ? { more } : {}), m: T } });

const clockBus = { kind: 'clock', start: BUS.start };
const clockStation = { kind: 'clock', start: STATION.start };
const R1 = BUS.meet[0];
const R2 = BEACONS.meet[0];
const R3 = STATION.meet[0];
const R5 = KEEPERS.meet[0];

const bus = frAll({
  id: 'bus',
  name: 'L’arrêt de bus',
  art: 'buses',
  module: 1,
  key: {
    id: K.pilier,
    name: 'la clé des multiples communs',
    rule: `des bus toutes les $${R1[0]}$ et $${R1[1]}$${NB}min se retrouvent à chaque multiple commun de $${R1[0]}$ et de $${R1[1]}$\nle premier rendez-vous : le plus petit multiple commun non nul, $${lcmOf(R1)} = ${R1[0]} \\times ${lcmOf(R1) / R1[0]} = ${R1[1]} \\times ${lcmOf(R1) / R1[1]}$`,
  },
  bravo: 'Ils se retrouvent à chaque *multiple commun* de leurs deux rythmes. Tu gardes *les listes* des passages.',
  scene: {
    kind: 'rhythm',
    setting: 'street',
    sign: 'L’arrêt de bus',
    who: { name: 'Inès', outfit: 'teal', hair: 'brown', skin: 'wheat', style: 'long' },
    clock: 'l’horloge de l’arrêt',
    lanes: [
      { name: 'la ligne A', fem: true, look: 'bus', every: 'toutes les {n}' },
      { name: 'la ligne B', fem: true, look: 'bus', every: 'toutes les {n}' },
    ],
    axis: clockBus,
    span: 60,
    instruments: ['lists'],
    goals: [
      {
        kind: 'meet',
        pool: BUS.meet,
        need: 2,
        battery: 5,
        stops: 'all',
        intro:
          'Deux bus partent ensemble. Plante *ton drapeau* sur l’horloge là où ils se retrouvent, puis *Lancer ▸*.',
        ask: ([a, b]) =>
          `La ligne A passe toutes les $${a}$${NB}min, la ligne B toutes les $${b}$${NB}min. Elles partent ensemble à ${h(8)}${NB}: quand se retrouvent-elles${NN}?`,
      },
      {
        kind: 'all',
        pool: BUS.all,
        count: 3,
        battery: 4,
        intro: `Maintenant *tous* les rendez-vous jusqu’à ${h(9)} : trois drapeaux, un par rendez-vous.`,
        ask: ([a, b]) =>
          `Toutes les $${a}$${NB}min et toutes les $${b}$${NB}min${NN}: je veux leurs trois premiers rendez-vous.`,
      },
      {
        kind: 'once',
        pool: BUS.once,
        span: 120,
        intro: 'Ces bus-là vont loin. *Un seul lancer* : l’horloge saute droit à ton drapeau.',
        ask: ([a, b]) =>
          `Toutes les $${a}$${NB}min et toutes les $${b}$${NB}min, partis à ${h(8)}${NB}: leur premier rendez-vous${NN}?`,
        evidence: meetClaim(K.pilier),
      },
    ],
  },
});

const beacons = frAll({
  id: 'phares',
  name: 'Les deux phares',
  art: 'beacons',
  module: 2,
  key: {
    id: K.facteurs,
    name: 'la clé des facteurs premiers',
    rule: `$${R2[0]} = 2 \\times 3 \\times 11$ et $${R2[1]} = 2^{3} \\times 11$\nchaque facteur premier, avec son plus grand exposant${NB}: $2^{3} \\times 3 \\times 11 = ${lcmOf(R2)}$`,
  },
  bravo: 'Les grands nombres se cassent en *briques* premières : chaque brique, avec son plus grand exposant.',
  scene: {
    kind: 'rhythm',
    setting: 'coast',
    sign: 'Les deux phares',
    who: { name: 'Malo', outfit: 'navy', hair: 'black', skin: 'brown', style: 'short' },
    clock: 'le chronomètre',
    lanes: [
      {
        name: 'le phare du Nord',
        look: 'beam',
        every: 'un éclair toutes les {n}',
        word: 'éclair',
        at: 'éclaire',
        past: 'a éclairé',
        on: 'tourne encore',
        none: 'n’a pas encore éclairé',
      },
      {
        name: 'le phare de la Pointe',
        look: 'beam',
        every: 'un éclair toutes les {n}',
        word: 'éclair',
        at: 'éclaire',
        past: 'a éclairé',
        on: 'tourne encore',
        none: 'n’a pas encore éclairé',
      },
    ],
    axis: { kind: 'count', unit: 's' },
    span: 600,
    instruments: ['lists', 'bricks'],
    goals: [
      {
        kind: 'meet',
        pool: BEACONS.meet,
        need: 2,
        battery: 5,
        intro:
          'Deux phares s’allument ensemble. Trop long à attendre : regarde *les briques* de leurs nombres, plante ton drapeau, puis lance.',
        ask: ([a, b]) =>
          `Le phare du Nord éclaire toutes les $${a}$${NB}s, celui de la Pointe toutes les $${b}$${NB}s. Quand éclairent-ils de nouveau ensemble${NN}?`,
      },
      {
        kind: 'once',
        pool: BEACONS.once,
        intro: '*Un seul lancer* : le chronomètre saute droit à ton drapeau.',
        ask: ([a, b]) => `Toutes les $${a}$${NB}s et toutes les $${b}$${NB}s${NN}: leur prochain éclair ensemble${NN}?`,
        evidence: meetClaim(K.facteurs),
      },
    ],
  },
});

const station = frAll({
  id: 'station',
  name: 'La station',
  art: 'tram',
  key: {
    id: K.rendezvous,
    name: 'la clé des rendez-vous',
    rule: `partis ensemble à ${h(7, 30)}, toutes les $${R3[0]}$ et $${R3[1]}$${NB}min${NB}: ils repartent ensemble $${lcmOf(R3)}$${NB}min plus tard, à ${labelOf(clockStation, lcmOf(R3))}\n$${lcmOf(R3)} = ${R3[0]} \\times ${lcmOf(R3) / R3[0]} = ${R3[1]} \\times ${lcmOf(R3) / R3[1]}$${NB}: $${lcmOf(R3) / R3[0]}$ passages du tram, $${lcmOf(R3) / R3[1]}$ de la navette`,
  },
  bravo: 'Le rendez-vous se traduit en *multiple commun*, puis revient à l’histoire : une heure, des passages.',
  scene: {
    kind: 'rhythm',
    setting: 'station',
    sign: 'La station',
    who: { name: 'Yanis', outfit: 'orange', hair: 'brown', skin: 'tan', style: 'short' },
    clock: 'l’horloge',
    lanes: [
      { name: 'le tram', look: 'tram', every: 'toutes les {n}' },
      { name: 'la navette', fem: true, look: 'bus', every: 'toutes les {n}' },
    ],
    axis: clockStation,
    span: 60,
    instruments: ['lists', 'bricks', 'words'],
    goals: [
      {
        kind: 'meet',
        pool: STATION.meet,
        battery: 4,
        intro: 'À la station, *les mots* écrivent ce que fait chaque ligne. Plante ton drapeau, puis lance.',
        ask: ([a, b]) =>
          `Le tram passe toutes les $${a}$${NB}min, la navette toutes les $${b}$${NB}min, depuis ${h(7, 30)}. Quand repartent-ils ensemble${NN}?`,
      },
      {
        kind: 'set',
        pool: STATION.set,
        range: STATION.range,
        battery: 5,
        intro: 'À toi de régler *le rythme du tram* (◂ ▸ ou sa poignée) : ils doivent se retrouver au drapeau doré.',
        ask: ([fixed, target]) =>
          `La navette passe toutes les $${fixed}$${NB}min. Règle le tram pour qu’ils se retrouvent pour la première fois à ${labelOf(clockStation, target)}.`,
      },
      {
        kind: 'once',
        pool: STATION.once,
        span: 90,
        intro: '*Un seul lancer* : l’horloge saute droit à ton drapeau.',
        ask: ([a, b]) =>
          `Un tram toutes les $${a}$${NB}min, une navette toutes les $${b}$${NB}min, depuis ${h(7, 30)}${NN}: à quelle heure repartent-ils ensemble${NN}?`,
        evidence: meetClaim(K.rendezvous),
      },
    ],
  },
});

const ribbons = frAll({
  id: 'rubans',
  name: 'L’atelier des rubans',
  art: 'ribbons',
  bravo: 'Les plus longs morceaux qui coupent les deux rubans sans reste : le *plus grand diviseur commun*.',
  scene: {
    kind: 'rhythm',
    setting: 'workshop',
    sign: 'L’atelier des rubans',
    who: { name: 'Léa', outfit: 'violet', hair: 'red', skin: 'wheat', style: 'long' },
    lanes: [
      { name: 'le ruban 1', look: 'ribbon' },
      { name: 'le ruban 2', look: 'ribbon' },
    ],
    axis: { kind: 'count', unit: 'cm' },
    unit: 'cm',
    span: 40,
    instruments: ['bricks', 'words'],
    goals: [
      {
        kind: 'share',
        pool: RIBBONS.small,
        battery: 5,
        intro:
          'L’autre sens : on coupe les deux rubans en morceaux *tous de la même longueur*, sans reste. Ton drapeau : la longueur d’un morceau.',
        ask: ([a, b]) =>
          `Deux rubans de $${a}$${NB}cm et $${b}$${NB}cm. Des morceaux égaux, les plus longs possible, sans chute${NN}!`,
      },
      {
        kind: 'share',
        pool: RIBBONS.big,
        span: 100,
        battery: 4,
        intro: 'Des rubans plus longs. Les briques aident : ce que les deux nombres ont *en commun*.',
        ask: ([a, b]) => `$${a}$${NB}cm et $${b}$${NB}cm${NN}: les morceaux égaux les plus longs, sans chute${NN}?`,
      },
    ],
  },
});

const keepers = frAll({
  id: 'gardiens',
  name: 'Les trois gardiens',
  art: 'watch',
  module: 3,
  key: {
    id: K.equipes,
    name: 'la clé des trois rythmes',
    rule: `gardes tous les $${R5[0]}$, $${R5[1]}$ et $${R5[2]}$ jours, tous de garde le jour $1$${NB}: de nouveau ensemble le jour $1 + ${lcmOf(R5)} = ${1 + lcmOf(R5)}$\non compte les jours *depuis* le jour $1$`,
  },
  bravo: 'Trois rythmes, un seul rendez-vous : le jour $1$ + leur plus petit multiple commun.',
  scene: {
    kind: 'rhythm',
    setting: 'park',
    sign: 'Les trois gardiens du parc',
    who: { name: 'Nora', outfit: 'green', hair: 'black', skin: 'brown', style: 'long' },
    clock: 'le calendrier',
    lanes: [
      {
        name: 'Lina',
        fem: true,
        look: 'keeper',
        every: 'de garde tous les {n}',
        word: 'garde',
        at: 'est de garde',
        past: 'était de garde',
        on: 'se repose',
        none: 'n’a pas encore repris sa garde',
      },
      {
        name: 'Sami',
        look: 'keeper',
        every: 'de garde tous les {n}',
        word: 'garde',
        at: 'est de garde',
        past: 'était de garde',
        on: 'se repose',
        none: 'n’a pas encore repris sa garde',
      },
      {
        name: 'Noé',
        look: 'keeper',
        every: 'de garde tous les {n}',
        word: 'garde',
        at: 'est de garde',
        past: 'était de garde',
        on: 'se repose',
        none: 'n’a pas encore repris sa garde',
      },
    ],
    axis: { kind: 'day' },
    span: 100,
    instruments: ['lists', 'bricks', 'words'],
    goals: [
      {
        kind: 'meet',
        pool: KEEPERS.meet,
        battery: 5,
        intro:
          'Trois gardiens, trois rythmes. Tous les trois sont de garde *le jour 1*. Plante ton drapeau, puis lance.',
        ask: ([a, b, c]) =>
          `Lina est de garde tous les $${a}$ jours, Sami tous les $${b}$, Noé tous les $${c}$. Tous les trois le jour $1$${NN}: et ensuite${NN}?`,
      },
      {
        kind: 'once',
        pool: KEEPERS.once,
        intro: '*Un seul lancer* : le calendrier saute droit à ton drapeau.',
        ask: ([a, b, c]) =>
          `Tous les $${a}$, $${b}$ et $${c}$ jours, tous les trois le jour $1$${NN}: le prochain jour où ils sont tous de garde${NN}?`,
        evidence: meetClaim(K.equipes),
      },
    ],
  },
});

// —— the written answers, as on paper ——
/** The smallest common multiple, then by the prime factors, then three rhythms in days. */
export const W = { pilier: [14, 35], facteurs: [84, 90], jours: [6, 8, 9] };
const m1 = lcmOf(W.pilier);
const m2 = lcmOf(W.facteurs);
const m3 = lcmOf(W.jours);
export const WRITTEN = frAll({
  pilier: {
    intro: 'Sans horloge, comme sur ta copie.',
    prompt: `Deux lampes clignotent ensemble, l’une toutes les $${W.pilier[0]}$${NB}s, l’autre toutes les $${W.pilier[1]}$${NB}s. Au bout de combien de secondes clignotent-elles de nouveau ensemble${NN}?`,
    template: [{ a: m1 }, ' s'],
    help: `Cherche le plus petit nombre non nul qui est à la fois dans la table de $${W.pilier[0]}$ et dans celle de $${W.pilier[1]}$.`,
    bravo: `$${m1} = ${W.pilier[0]} \\times ${m1 / W.pilier[0]} = ${W.pilier[1]} \\times ${m1 / W.pilier[1]}$.`,
    lineText: `$${W.pilier[0]}$ et $${W.pilier[1]}$`,
    evidence: ([m]) => ({ key: K.pilier, claim: { kind: 'ppcm', a: W.pilier[0], b: W.pilier[1], m } }),
  },
  facteurs: {
    intro: 'Avec les briques, comme sur ta copie.',
    prompt: `On sait que $${W.facteurs[0]} = 2^{2} \\times 3 \\times 7$ et $${W.facteurs[1]} = 2 \\times 3^{2} \\times 5$. Calcule le plus petit multiple commun non nul de $${W.facteurs[0]}$ et de $${W.facteurs[1]}$.`,
    template: [{ a: m2 }],
    help: 'Prends chaque facteur premier qui apparaît, avec son plus grand exposant.',
    bravo: `$2^{2} \\times 3^{2} \\times 5 \\times 7 = ${tx(m2)}$.`,
    lineText: `$${W.facteurs[0]}$ et $${W.facteurs[1]}$`,
    evidence: ([m]) => ({ key: K.facteurs, claim: { kind: 'ppcm', a: W.facteurs[0], b: W.facteurs[1], m } }),
  },
  jours: {
    intro: 'Trois rythmes en jours, comme sur ta copie.',
    prompt: `Trois gardiens sont de garde le jour $1$. Ensuite, l’un revient tous les $${W.jours[0]}$ jours, l’autre tous les $${W.jours[1]}$ jours, le dernier tous les $${W.jours[2]}$ jours. Quel est le prochain jour où ils sont tous les trois de garde${NN}?`,
    template: ['le jour ', { a: 1 + m3 }],
    help: 'Compte les jours depuis le jour $1$ : le jour $1$ + le plus petit multiple commun.',
    bravo: `$1 + ${m3} = ${1 + m3}$ : le jour $${1 + m3}$.`,
    lineText: `$${W.jours.join('$, $')}$ jours`,
    evidence: ([d]) => ({
      key: K.equipes,
      claim: { kind: 'ppcm', a: W.jours[0], b: W.jours[1], more: [W.jours[2]], m: d - 1 },
    }),
  },
});

// —— the exam sheet: two shuttles ——
/** Two shuttles leave the station together at 7 h, back every 26 and every 39 minutes. */
export const SHUTTLES = { a: 26, b: 39, start: 7 };
const sm = lcmOf([SHUTTLES.a, SHUTTLES.b]);
const sH = SHUTTLES.start + Math.floor(sm / 60);
const sM = sm % 60;
export const BREVET = frAll({
  title: 'Les deux navettes',
  statement: `Deux navettes partent ensemble de la gare à ${h(SHUTTLES.start)}. La première y revient toutes les $${SHUTTLES.a}$ minutes, la seconde toutes les $${SHUTTLES.b}$ minutes.`,
  parts: [
    {
      key: K.pilier,
      q: 'Au bout de combien de minutes repartent-elles ensemble pour la première fois ?',
      template: [{ a: sm }, ' min'],
      help: `Le plus petit multiple commun non nul de $${SHUTTLES.a}$ et de $${SHUTTLES.b}$.`,
      ok: `$${sm} = ${SHUTTLES.a} \\times ${sm / SHUTTLES.a} = ${SHUTTLES.b} \\times ${sm / SHUTTLES.b}$.`,
      evidence: ([m]) => ({ key: K.pilier, claim: { kind: 'ppcm', a: SHUTTLES.a, b: SHUTTLES.b, m } }),
    },
    {
      key: K.rendezvous,
      q: 'À quelle heure ?',
      template: [{ a: sH }, ' h ', { a: sM }],
      help: `Ajoute ces minutes à ${h(SHUTTLES.start)}.`,
      ok: `${h(SHUTTLES.start)} + $${sm}$ min = ${h(sH, sM)}.`,
      evidence: ([H, M]) => ({
        key: K.rendezvous,
        claim: { kind: 'ppcm', a: SHUTTLES.a, b: SHUTTLES.b, m: (H - SHUTTLES.start) * 60 + M },
      }),
    },
    {
      key: K.rendezvous,
      q: 'Combien de tours chaque navette a-t-elle faits ?',
      template: ['la première : ', { a: sm / SHUTTLES.a }, ' tours, la seconde : ', { a: sm / SHUTTLES.b }, ' tours'],
      help: 'Chaque navette : le temps du rendez-vous divisé par son propre temps de tour.',
      ok: `$${sm} \\div ${SHUTTLES.a} = ${sm / SHUTTLES.a}$ et $${sm} \\div ${SHUTTLES.b} = ${sm / SHUTTLES.b}$.`,
      evidence: ([x, y]) =>
        x * SHUTTLES.a !== sm
          ? { key: K.rendezvous, claim: { kind: 'pair', a: sm, b: SHUTTLES.a, e: x } }
          : { key: K.rendezvous, claim: { kind: 'pair', a: sm, b: SHUTTLES.b, e: y } },
    },
  ],
  bravo: 'Le plus petit multiple commun, puis l’heure, puis les tours : le rendez-vous est traduit.',
});

const round = (id, name, art, { text, bravo, ...more }) => ({
  id,
  name,
  art,
  text: fr(text),
  bravo: fr(bravo),
  ...more,
});

export const ROAD = {
  title: 'Engrenages et rendez-vous : quand deux rythmes se retrouvent',
  world: 'Le monde réglable',
  hello: fr('On part en tournée. *→* pour rouler ; à chaque arrêt, quelqu’un attend un rendez-vous.'),
  method: fr(
    'La méthode : je cherche le plus petit multiple commun non nul (les listes, ou les briques avec leur plus grand exposant), puis je reviens à l’histoire : une heure, un jour, des passages.',
  ),
  next: {
    title: 'Vers le brevet — Multiples et diviseurs',
    path: '/courses/college/3e/nombres_calculs/vers-le-brevet-multiples-et-diviseurs',
  },
  places: [
    bus,
    beacons,
    station,
    ribbons,
    keepers,
    round('carnet', 'Le carnet', 'carnet', {
      text: 'Trois réponses à écrire, comme sur ta copie.',
      bravo: 'Sur l’horloge ou sur ta copie : le même plus petit multiple commun.',
      rounds: [() => written(WRITTEN.pilier), () => written(WRITTEN.facteurs), () => written(WRITTEN.jours)],
    }),
    round('brevet', 'Le défi brevet', 'brevet', {
      module: 4,
      text: 'Un problème comme sur le sujet : trois questions qui s’enchaînent.',
      bravo: 'Le multiple commun, l’heure, les tours : tout le rendez-vous.',
      rounds: [() => brevet(BREVET)],
    }),
    round('fiche', 'La fiche', 'fiche', {
      text: 'Ta page de révision : les méthodes, un exemple, les pièges.',
      bravo: 'Tout est sur la fiche : elle reste ouverte depuis la carte.',
      rounds: [
        () =>
          fiche(
            frAll({
              rules: [
                {
                  rule: 'les multiples communs, le premier non nul',
                  name: 'le premier rendez-vous',
                  ex: `$${lcmOf(R1)} = ${R1[0]} \\times ${lcmOf(R1) / R1[0]} = ${R1[1]} \\times ${lcmOf(R1) / R1[1]}$`,
                },
                {
                  rule: 'chaque facteur, son plus grand exposant',
                  name: 'par les briques',
                  ex: `$2^{3} \\times 3 \\times 11 = ${lcmOf(R2)}$`,
                },
                {
                  rule: 'traduire, puis revenir à l’histoire',
                  name: 'un rendez-vous',
                  ex: `${h(7, 30)} + $${lcmOf(R3)}$ min = ${labelOf(clockStation, lcmOf(R3))}`,
                },
                {
                  rule: 'les morceaux les plus longs, sans reste',
                  name: 'le plus grand diviseur commun',
                  ex: `$${gcd(...RIBBONS.small[0])}$ divise $${RIBBONS.small[0][0]}$ et $${RIBBONS.small[0][1]}$`,
                },
              ],
              example: [
                `Bus toutes les $${R1[0]}$ et $${R1[1]}$ min, partis à ${h(8)}`,
                `$${lcmOf(R1)} = ${R1[0]} \\times ${lcmOf(R1) / R1[0]} = ${R1[1]} \\times ${lcmOf(R1) / R1[1]}$`,
                `ils se retrouvent à ${labelOf(clockBus, lcmOf(R1))}`,
              ],
              traps: [
                'Multiplier les deux nombres : un rendez-vous, mais pas toujours le premier.',
                'Oublier le jour $1$ quand on compte les jours.',
                'Prendre le plus petit exposant au lieu du plus grand.',
              ],
              words: [
                ['multiple commun', 'un nombre qui est dans les deux tables'],
                ['plus petit multiple commun', 'le premier non nul : le premier rendez-vous'],
                ['plus grand diviseur commun', 'le plus long morceau qui coupe les deux sans reste'],
              ],
            }),
          ),
      ],
    }),
  ],
};

export const lesson = {
  ...isles,
  road: checkRoad(ROAD, isles.keys),
  // the world this lesson played before stays playable at `?monde=iles` (`tunable/Tunable.jsx`)
  keep: { iles: 'divisor-isles' },
  // the training space's levels are the isles' ladder: they open in the isles world
  levelsIn: 'divisor-isles',
  // the class board keeps the isles' plank bridges under its cards (`lessonScripts.js › boardAskOf`)
  boardAsk: 'bridge',
};
