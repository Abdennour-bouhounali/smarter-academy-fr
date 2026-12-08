/**
 * ZÉRO'S VOICE for « Ligne Express » (owner, 2026-12-07: « use it to generate speech for the lesson … the student could
 * stop it, run it again; the music background becomes very low when the speech starts »). PURE.
 *
 * `voiceOf(X)` → { model, voice, style, lines: { id: { say, screen? } } } — read by the engine (`lesson.express.voice`)
 * and by the generator (`node scripts/voice/generate-voice.mjs --script <this lesson's express.js> --out
 * apps/web/public/sounds/ligne-express/voice`), which makes one mp3 per line with Google's speech model, offline.
 *   - `say`: what is SPOKEN — the maths as it is read aloud (« f de x égale quatre x »), no « … » (the voice stumbles on
 *     it), no symbol (%, €, ⚡, m/s spelled out).
 *   - `screen`: the EXACT text Zéro's card shows; when the card shows it, the line plays by itself. A line without
 *     `screen` is played by name (a card, a window). A sentence built from HIS answers has no line: it stays text.
 * Never a line that says a right answer the screen does not already show.
 * The voice: Google Cloud Text-to-Speech, `fr-FR-Chirp3-HD-Puck` (owner, 2026-12-07: « use Puck from google text to
 * speech », after hearing it beside Piper siwis — « it sounds a robot » —, Kokoro and four other Chirp 3 HD voices);
 * its own Cloud key `GOOGLE_TTS_API_KEY`, never the Gemini one. No style. Before: Piper siwis (CC-BY 4.0), then Gemini Puck.
 */
import { allNumbers, shownOf } from './waves';

/** The check-up, as it is said: [question, [why of wrong 1, why of wrong 2]] — in the order of `X.check.questions`. */
const CHECK = [
  [
    'Le point A, de coordonnées deux et sept. Quelle est son abscisse ?',
    [
      'Sept est écrit en second : c’est l’ordonnée. L’abscisse s’écrit en premier.',
      'Neuf, c’est deux plus sept : on n’additionne pas les coordonnées, on lit l’une d’elles.',
    ],
  ],
  [
    'Quatre cahiers coûtent huit euros. Combien coûte un cahier ?',
    [
      'Quatre, c’est huit moins quatre : tu as retiré le nombre de cahiers. Le prix se partage entre les quatre cahiers.',
      'Trente-deux, c’est quatre fois huit : un seul cahier ne peut pas coûter plus cher que quatre.',
    ],
  ],
  [
    'f de x égale deux x. Combien vaut f de cinq ?',
    [
      'Sept, c’est deux plus cinq : deux x veut dire deux fois x, une multiplication.',
      'Tu as divisé cinq par deux : deux x veut dire deux fois x.',
    ],
  ],
  [
    'Le point de coordonnées quatre et zéro : sur quoi se trouve-t-il ?',
    [
      'Sur l’axe des ordonnées, c’est l’abscisse qui vaut zéro : ici, elle vaut quatre.',
      'À l’origine, les deux coordonnées valent zéro : ici, l’abscisse vaut quatre.',
    ],
  ],
  [
    'Le prix est proportionnel au nombre de cahiers : trois cahiers coûtent six euros. Combien coûtent sept cahiers ?',
    [
      'Tu as ajouté quatre euros pour quatre cahiers de plus : en proportionnalité, on multiplie, on n’ajoute pas.',
      'Vingt et un, c’est trois fois sept : tu as multiplié les deux nombres de cahiers, pas le prix d’un cahier.',
    ],
  ],
  [
    'f de x égale trois x moins un. Combien vaut f de quatre ?',
    [
      'Le signe devant un est un moins : on retire un, on ne l’ajoute pas.',
      'Trois x veut dire trois fois x : il y a une multiplication entre trois et quatre.',
    ],
  ],
  [
    'Dans un tableau de proportionnalité, deux donne dix, et cinq donne vingt-cinq. Quel est le coefficient ?',
    [
      'Huit, c’est dix moins deux : c’est un écart. Le coefficient multiplie la première ligne.',
      'Quinze, c’est vingt-cinq moins dix : c’est un écart entre deux nombres, pas un coefficient.',
    ],
  ],
  [
    'Un taxi : trois euros à la montée, puis deux euros par kilomètre. Le prix est-il proportionnel à la distance ?',
    [
      'Augmenter ensemble ne suffit pas : regarde le prix pour zéro kilomètre.',
      'Les deux euros par kilomètre ne sont pas tout le prix : il y a aussi les trois euros de la montée.',
    ],
  ],
];

/** The four windows of the lesson, as they are read: the idea, the method, the trap, the brevet example. */
const WINDOWS = {
  lineaire: {
    idea: 'Une fonction qui multiplie x par un nombre fixe a, et rien d’autre, s’appelle une fonction linéaire. On écrit : f de x égale a x.',
    method:
      'f de dix-neuf, c’est l’image de dix-neuf : ce n’est pas un produit. Le nombre a s’appelle le coefficient : pour toute valeur non nulle, f de x divisé par x égale a. Et l’image de zéro est toujours zéro : f de zéro égale a fois zéro, égale zéro.',
    trap: 'Attention : f de x égale quatre x plus quatre n’est pas linéaire. On ajoute quatre, et f de zéro vaut quatre.',
    exam: 'Au brevet. f de x égale quatre x : justifier que f est linéaire, et calculer f de quinze. Réponse : f de x égale quatre x est de la forme a x, avec a égale quatre, donc f est linéaire. Et f de quinze égale quatre fois quinze, égale soixante.',
  },
  droite: {
    idea: 'Dans un repère, la représentation graphique d’une fonction linéaire est une droite qui passe par l’origine.',
    method:
      'L’origine est déjà un point de la droite. On choisit une valeur de x, on calcule f de x, et on place ce point. Puis on trace à la règle la droite qui passe par ces deux points.',
    trap: 'Attention : relier deux points sans passer par l’origine. La droite d’une fonction linéaire y passe toujours.',
    exam: 'Au brevet. Tracer la représentation graphique de d de x égale six x. Réponse : d est linéaire, sa représentation est une droite qui passe par l’origine. d de cinquante égale six fois cinquante, égale trois cents : elle passe aussi par le point de coordonnées cinquante et trois cents.',
  },
  coefficient: {
    idea: 'Un nombre x non nul et son image f de x suffisent pour retrouver le coefficient : a égale f de x divisé par x.',
    method:
      'On écrit f de x égale a x avec le nombre et son image : a fois trente-six égale deux cent cinquante-deux. On divise l’image par le nombre : a égale deux cent cinquante-deux divisé par trente-six, égale sept. Et on vérifie : sept fois trente-six égale deux cent cinquante-deux.',
    trap: 'Attention : diviser à l’envers, trente-six divisé par deux cent cinquante-deux, ou soustraire les deux nombres.',
    exam: 'Au brevet. f est linéaire, et f de trente-six égale deux cent cinquante-deux. Déterminer f de x. Réponse : f de x égale a x, et f de trente-six égale deux cent cinquante-deux, donc a égale deux cent cinquante-deux divisé par trente-six, égale sept. Donc f de x égale sept x.',
  },
  modeliser: {
    idea: 'Deux grandeurs proportionnelles : on passe de l’une à l’autre par une fonction linéaire. Par exemple, m de x égale quarante x.',
    method:
      'On écrit : soit x, ce que x représente, avec son unité. Le coefficient, c’est ce qui correspond à une seule unité : quarante grammes pour une louche. Et on répond par une phrase, avec l’unité.',
    trap: 'Attention : une grandeur qui ne vaut pas zéro au départ, comme le bol sur la balance ou la montée du taxi, n’est pas proportionnelle.',
    exam: 'Au brevet. Une louche contient quarante grammes de farine. Combien de louches pour cinq cent vingt grammes ? Réponse : soit x le nombre de louches, m de x égale quarante x. Quarante x égale cinq cent vingt, donc x égale cinq cent vingt divisé par quarante, égale treize. Il faut treize louches.',
  },
};

const line = (say, screen) => (screen ? { say, screen } : { say });

/**
 * THE LAST ROUND, as it is said (owner, 2026-12-07: « the questions of la dernière tournée are not being read »): its
 * questions are dealt with fresh numbers (`world/waves.js`), so a line is recorded for EVERY text it can show — each
 * question, each reason of a wrong parcel — by the numbers each kind draws (`allNumbers`). `q`: the question said,
 * `whys`: the reasons of its two wrong answers, in the order of `TEXTS`.
 */
const RUSH = {
  image: ({ a, x }) => ({
    q: `f de x égale ${a} x. Combien vaut f de ${x} ?`,
    whys: [
      `${a} x veut dire ${a} fois x : entre les deux, il y a une multiplication.`,
      'Tu as compté une fois de trop : multiplie seulement par le nombre donné.',
    ],
  }),
  reconnaitre: ({ a, b }) => ({
    q: 'Laquelle de ces fonctions est une fonction linéaire ?',
    whys: [
      `Cette fonction ajoute ${b} : l’image de zéro n’est pas zéro.`,
      `Cette fonction ajoute ${a} à x : elle ne le multiplie pas.`,
    ],
  }),
  point: ({ a, x }) => ({
    q: `Sur la droite de f de x égale ${a} x, quel est le point d’abscisse ${x} ?`,
    whys: [
      'L’abscisse s’écrit en premier : c’est le nombre de départ.',
      'L’ordonnée est l’image de l’abscisse : un produit, pas une somme.',
    ],
  }),
  coefficient: ({ a, x }) => ({
    q: `f est linéaire, et f de ${x} égale ${a * x}. Quel est son coefficient ?`,
    whys: [
      'Le coefficient multiplie le nombre pour donner l’image : on ne soustrait pas.',
      'Tu as multiplié l’image par le nombre : pour défaire une multiplication, on divise.',
    ],
  }),
  antecedent: ({ a, x }) => ({
    q: `${a} x égale ${a * x}. Combien vaut x ?`,
    whys: [
      `${a} x est un produit : on le défait par une division.`,
      'Teste cette valeur dans l’équation : les deux membres ne sont pas égaux.',
    ],
  }),
};

/** One line per distinct SCREEN text of the last round: { id: line }. Ids say the kind and the screen's numbers. */
export function rushLines(kinds) {
  const out = {};
  const byScreen = new Map();
  const add = (id, say, screen) => {
    if (byScreen.has(screen)) return;
    byScreen.set(screen, id);
    out[id] = line(say, screen);
  };
  [...new Set(kinds)].forEach((kind) =>
    allNumbers(kind).forEach((p) => {
      const shown = shownOf(kind, p);
      const said = RUSH[kind](p);
      const nums = Object.values(p).join('-');
      add(`rush-${kind}-${kind === 'reconnaitre' ? 'q' : nums}`, said.q, shown.q);
      shown.whys.forEach((screen, k) => add(`rush-${kind}-why${k + 1}-${nums}`, said.whys[k], screen));
    }),
  );
  return out;
}

export function voiceOf(X) {
  const lines = {
    // ── the evening's opening, the check-up ──
    hello: line(
      'Ce soir, on livre tout le quartier ! Avant de partir, on vérifie l’équipement, et ce que tu sais déjà.',
      X.hello,
    ),
    'check-intro': line(
      'On vérifie ce que tu dois déjà savoir : le repère, la proportionnalité, l’image par une fonction. Les premières questions sont faciles. On monte doucement.',
    ),
    'check-stomp': line(
      'Saute sur les grignoteurs, ils mangent les batteries : un éclair de plus à chaque fois !',
      'Saute sur les grignoteurs (ils mangent les batteries) : +1 ⚡ !',
    ),
    'run-hint': line(
      'Les colis roulent avec toi : prends ton temps. Place-toi dessous, et saute pour attraper ta réponse !',
      'Les colis roulent avec toi : prends ton temps. Place-toi dessous et saute pour attraper ta réponse !',
    ),
    right: line('Bonne réponse ! On repart.', 'Bonne réponse ! On repart.'),
    'check-rebound': line('Rebond ! Bien repris : deux éclairs de plus.', 'Rebond ! Bien repris : +2 ⚡'),
    found: line('Trouvé ! On repart.', 'Trouvé ! On repart.'),
    // ── the last round ──
    'rush-intro': line(
      'La dernière tournée, en trois parties, au format du brevet : cinq commandes sur la route, le tri, linéaire ou pas, puis le problème de ce soir, rédigé. Tout ce que tu as découvert ce soir. Tes bonnes réponses font grimper le multiplicateur, et il ne redescend jamais. Rien n’est chronométré : prends le temps de réfléchir.',
    ),
    delivered: line('Livré !', 'Livré !'),
    'rush-rebound': line('Rebond ! Cinquante points de plus.', 'Rebond ! +50 pt'),
    'rush-found': line('Trouvé ! Commande livrée.', 'Trouvé ! Commande livrée.'),
    end: line(
      'Fin de la soirée ! Tout le quartier est livré. Clique sur une fenêtre pour revoir la leçon.',
      'Fin de la soirée ! Tout le quartier est livré. Clique sur une fenêtre pour revoir la leçon.',
    ),
    // ── the road ──
    'calc-right': line('Juste ! Le feu passe au vert.', 'Juste ! Le feu passe au vert.'),
    // ── the brevet copies ──
    'copy-incomplete': line(
      'Complète toute la copie avant de la vérifier : chaque case compte au brevet.',
      'Complète toute la copie avant de la vérifier : chaque case compte au brevet.',
    ),
    'copy-perfect': line(
      'Copie parfaite : c’est exactement ce qu’un correcteur attend.',
      'Copie parfaite : c’est exactement ce qu’un correcteur attend.',
    ),
    // ── 1. the charging station ──
    'borne-play': line(
      'L’équipe vient chercher des packs chargés. Glisse la prise dans le pack, retire-la quand tu veux : la borne imprime un ticket à chaque charge.',
      'L’équipe vient chercher des packs chargés. Glisse la prise dans le pack, retire-la quand tu veux : la borne imprime un ticket à chaque charge.',
    ),
    'borne-short': line(
      'Laisse la prise branchée au moins une minute.',
      'Laisse la prise branchée au moins une minute.',
    ),
    'borne-more': line(
      'Trois durées : assez pour chercher la règle de la borne. Continue autant que tu veux, ou passe à la suite.',
      'Trois durées : assez pour chercher la règle de la borne. Continue autant que tu veux, ou passe à la suite.',
    ),
    'borne-quot': line(
      'Regarde tes tickets. Sur chacun, divise le pourcentage gagné par le nombre de minutes.',
      'Regarde tes tickets. Sur chacun, divise le pourcentage gagné par le nombre de minutes.',
    ),
    'borne-formula': line(
      'Pour x minutes branchées, la borne donne f de x pour cent. Choisis sa formule : je la teste sur chacun de tes tickets.',
      'Pour $x$ minutes branchées, la borne donne $f(x)$ %. Choisis sa formule : je la teste sur chacun de tes tickets.',
    ),
    'borne-copy': line(
      'Au brevet, il faut justifier. Complète la copie : les nombres au clavier, les mots d’un clic.',
      'Au brevet, il faut justifier. Complète la copie : les nombres au clavier, les mots d’un clic.',
    ),
    // ── 2. the GPS ──
    'gps-play': line(
      'Monte la poignée sur une vitesse : le vélo part, et le GPS pose un point toutes les quinze secondes. Essaie plusieurs vitesses, et le feu des bouchons. Puis attrape les deux bouts ronds de la règle.',
      'Monte la poignée sur une vitesse : le vélo part, et le GPS pose un point toutes les 15 s. Essaie plusieurs vitesses, et le feu des bouchons. Puis attrape les deux bouts ronds de la règle.',
    ),
    'gps-jam': line(
      'Les bouchons : la règle touche quelques points, jamais tous. Ces points ne sont pas alignés.',
      'Les bouchons : la règle touche quelques points, jamais tous. Ces points ne sont pas alignés.',
    ),
    'gps-again': line(
      'Encore une droite qui passe par l’origine. Plus tu roules vite, plus elle est pentue.',
      'Encore une droite qui passe par l’origine — plus tu roules vite, plus elle est pentue.',
    ),
    'gps-jam-ride': line(
      'Dans les bouchons, le vélo s’arrête et repart : essaie de poser la règle sur ces points-là.',
      'Dans les bouchons, le vélo s’arrête et repart : essaie de poser la règle sur ces points-là.',
    ),
    'gps-copy': line(
      'Au brevet, on justifie avant de calculer. Complète la copie.',
      'Au brevet, on justifie avant de calculer. Complète la copie.',
    ),
    // ── 3. the convoy ──
    'convoy-copy': line(
      'Au brevet : on écrit l’égalité, on divise, on vérifie. Complète la copie.',
      'Au brevet : on écrit l’égalité, on divise, on vérifie. Complète la copie.',
    ),
    // ── 4. the crêperie ──
    'crepe-no-bowl': line(
      'Pose d’abord le bol : la farine ne se verse pas sur le plateau.',
      'Pose d’abord le bol : la farine ne se verse pas sur le plateau.',
    ),
    'crepe-full': line(
      'Le bol est plein : vide-le, ou retire une louche.',
      'Le bol est plein : vide-le ou retire une louche.',
    ),
    'crepe-bowl-back': line(
      'Le bol est revenu, vide. Que montre la balance ?',
      'Le bol est revenu, vide. Que montre la balance ?',
    ),
    'crepe-bowl-off': line(
      'Sans bol, pas de farine à verser. La balance n’a plus que son plateau : regarde ce qu’elle affiche.',
      'Sans bol, pas de farine à verser… La balance n’a plus que son plateau : regarde ce qu’elle affiche.',
    ),
    'crepe-tare-later': line(
      'La tare servira tout à l’heure : pour l’instant, Lou pèse avec son bol.',
      'La TARE servira tout à l’heure : pour l’instant, Lou pèse avec son bol.',
    ),
    'crepe-zero': line(
      'La balance affiche zéro avec le bol vide. Verse des louches, et regarde le graphique.',
      'La balance affiche 0 avec le bol vide. Verse des louches et regarde le graphique.',
    ),
    'crepe-play': line(
      'Lou pèse sa farine dans un bol posé sur la balance. Verse des louches : glisse la louche jusqu’au bol, ou touche le sac. Le carnet et le graphique suivent la balance.',
      'Lou pèse sa farine dans un bol posé sur la balance. Verse des louches : glisse la louche jusqu’au bol, ou touche le sac. Le carnet et le graphique suivent la balance.',
    ),
    'crepe-ask': line(
      'Lou veut savoir : ce que la balance affiche est-il proportionnel au nombre de louches ?',
      'Lou veut savoir : ce que la balance affiche est-il proportionnel au nombre de louches ?',
    ),
    'crepe-set': line(
      'Ta balance est réglée : zéro louche donne zéro gramme, et les points du graphique sont alignés avec l’origine. Écris la fonction m.',
      'Ta balance est réglée : 0 louche donne 0 g, et les points du graphique sont alignés avec l’origine. Écris la fonction $m$.',
    ),
    'crepe-copy': line(
      'Au brevet : soit x, puis l’équation, puis la phrase de réponse. Complète la copie.',
      'Au brevet : « Soit $x$… », l’équation, la phrase de réponse. Complète la copie.',
    ),
  };

  // the check-up's questions and the reasons of its wrong parcels: their screen text is the content's own
  X.check.questions.forEach((q, i) => {
    lines[`check-q${i + 1}`] = line(CHECK[i][0], q.q);
    q.wrong.forEach(([, why], k) => {
      lines[`check-q${i + 1}-why${k + 1}`] = line(CHECK[i][1][k], why);
    });
  });
  // « 🔥 N bonnes réponses ! » (the check-up) and « 🔥 Multiplicateur ×N ! » (the last round)
  const NUMS = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit'];
  for (let n = 3; n <= X.check.questions.length; n += 1)
    lines[`streak-${n}`] = line(`${NUMS[n]} bonnes réponses !`, `🔥 ${n} bonnes réponses !`);
  for (let m = 2; m <= 4; m += 1)
    lines[`mult-${m}`] = line(`Multiplicateur fois ${NUMS[m]} !`, `🔥 Multiplicateur ×${m} !`);

  // ── the missions with a number the lesson DRAWS (never one he typed): one line per value it can draw ──
  const B = X.borne;
  // the council of 2026-12-08: the quotient he wrote, the prediction before the formula, the coefficient's name
  lines['borne-quot-ok'] = line(
    `Toujours ${B.rate} : chaque minute donne ${B.rate} pour cent. Le pourcentage gagné est proportionnel à la durée.`,
    `Toujours ${B.rate} : chaque minute donne ${B.rate} %. Le pourcentage gagné est proportionnel à la durée.`,
  );
  lines['borne-formula-ok'] = line(
    `Ta formule colle à chacun de tes tickets. Le ${B.rate}, c’est ce que donne chaque minute : on l’appelle le coefficient.`,
    `Ta formule colle à chacun de tes tickets. Le ${B.rate}, c’est ce que donne chaque minute : on l’appelle le coefficient.`,
  );
  B.guesses.forEach((n) => {
    lines[`borne-guess-${n}`] = line(
      `Aucun de tes tickets ne dure ${n} minutes. Que donnera la borne A ? Écris-le, puis branche.`,
      `Aucun de tes tickets ne dure ${n} minutes. Que donnera la borne A ? Écris-le, puis branche.`,
    );
    lines[`borne-guess-ok-${n}`] = line(
      `f de ${n} égale ${B.rate * n} : exact. Et pour n’importe quelle durée ? Le ${n} devient x.`,
      `$f(${n}) = ${B.rate * n}$ : exact. Et pour n’importe quelle durée ? Le ${n} devient $x$.`,
    );
  });
  B.asks.forEach((x) => {
    lines[`borne-test-${x}`] = line(
      `Une livreuse branche sa batterie vide sur la borne A pendant ${x} minutes. Combien de pour cent gagnera-t-elle ? Calcule, puis branche.`,
      `Une livreuse branche sa batterie vide sur la borne A pendant ${x} minutes. Combien de % gagnera-t-elle ? Calcule, puis branche.`,
    );
    lines[`borne-pile-${x}`] = line(
      `En ${x} minutes : ${B.rate * x} pour cent. Ta prédiction était exacte. Dis-moi pourquoi.`,
      `En ${x} min : ${B.rate * x} %. Ta prédiction était exacte. Dis-moi pourquoi.`,
    );
    // « parce que »: what is wrong with the reason « 4x veut dire 4 + x », on his own number
    lines[`borne-because-add-${x}`] = line(
      `Avec ${B.rate} plus x, le pack n’aurait gagné que ${B.rate + x} pour cent : il en montre bien plus.`,
      B.because(B.rate, x).find((o) => o.family === 'additive').why,
    );
    // the teammate's ticket (its minutes are drawn among the same durations): what is wrong with each wrong reading
    const [, times, over] = B.kenji(B.rate, x);
    lines[`borne-mate-times-${x}`] = line(`${B.rate} fois ${x} ferait bien plus que ${B.rate + x}.`, times.why);
    lines[`borne-mate-over-${x}`] = line(`${x} divisé par ${B.rate} ferait bien moins que ${B.rate + x}.`, over.why);
  });
  // the plan of 2026-12-07 — the station's beats « prévoir » and « varier »
  const mate = X.rivals.list[1] ?? X.rivals.list[0]; // the teammate whose ticket is wrong
  const wants = X.rivals.list[2] ?? X.rivals.list[0]; // the one who asks for an exact charge
  const same = (text) => line(text, text);
  Object.assign(lines, {
    'borne-estimate': same('Avant de calculer, une estimation : le pack sera-t-il à plus ou à moins de la moitié ?'),
    'borne-because-ok': same('Oui : une fonction linéaire répète toujours la même multiplication.'),
    'borne-because-ticket': same(B.because(B.rate, 1)[2].why),
    'borne-turbo': line(
      'Voici la borne Turbo. Avec elle, le pack arrive déjà chargé à 20 pour cent. Charge deux packs de durées différentes, puis compare leurs tickets.',
      'Voici la borne Turbo. Avec elle, le pack arrive déjà chargé à 20 %. Charge deux packs de durées différentes, puis compare leurs tickets.',
    ),
    'borne-turbo-ask': same(
      'Regarde la dernière ligne des deux tickets Turbo. Alors : la borne Turbo est-elle une fonction linéaire ?',
    ),
    'borne-turbo-ok': line(
      'Exact : à zéro minute, la Turbo affiche déjà 20 pour cent, et ses quotients changent. Elle n’est pas linéaire.',
      'Exact : à 0 minute, la Turbo affiche déjà 20 %, et ses quotients changent. Elle n’est pas linéaire.',
    ),
    'borne-turbo-why1': same(B.turboChoices[1].why),
    'borne-turbo-why2': line(
      'Monter ensemble ne suffit pas : regarde ce que le pack affiche à zéro minute.',
      B.turboChoices[2].why,
    ),
    'borne-mate': same(
      `${mate.name} a rempli un ticket à la main pour la borne A, et il s’est trompé. Qu’a-t-il fait ?`,
    ),
    'borne-mate-ok': same('Oui : il a ajouté au lieu de multiplier. Corrige son ticket.'),
    'borne-mate-fixed': same(`Ticket corrigé : ${mate.name} te remercie. Maintenant, rédige-le comme au brevet.`),
    'repair-open': same('Atelier express : on répare ça ensemble. Glisse sur le pack, minute après minute.'),
    'repair-done': same('Réparé ! Reprends là où tu en étais.'),
  });
  B.targets.forEach((y) => {
    lines[`borne-rev-${y}`] = line(
      `${wants.name} veut exactement ${y} pour cent. Combien de minutes faut-il ? Calcule, puis branche.`,
      `${wants.name} veut exactement ${y} %. Combien de minutes faut-il ? Calcule, puis branche.`,
    );
    lines[`borne-rev-ok-${y}`] = line(
      `${y / B.rate} minutes donnent ${y} pour cent. Tu viens de trouver un antécédent : le nombre de minutes qui donne ${y}.`,
      `${y / B.rate} min donnent ${y} %. Tu viens de trouver un antécédent : le nombre de minutes qui donne ${y}.`,
    );
  });
  const G = X.gps;
  G.speeds
    .filter((s) => !s.steps)
    .forEach((s) => {
      const spoken = `${s.a} mètres par seconde`;
      lines[`gps-line-${s.id}`] = line(
        `Tous les points à ${spoken} sont sur une droite. Et prolongée, elle passe par l’origine : à zéro seconde, zéro mètre. Essaie une autre vitesse.`,
        `Tous les points à ${s.label} sont sur une droite… et prolongée, elle passe par l’origine : à 0 s, 0 m. Essaie une autre vitesse.`,
      );
      lines[`gps-ride-${s.id}`] = line(
        `Trajet à ${spoken} enregistré. Pose la règle sur ses points, ou essaie une autre vitesse.`,
        `Trajet à ${s.label} enregistré. Pose la règle sur ses points, ou essaie une autre vitesse.`,
      );
    });
  G.asks.forEach((x) => {
    lines[`gps-test-${x}`] = line(
      `La cliente habite à ${x} secondes de vélo. Place le point de la droite d’abscisse ${x} : tape son ordonnée, la droite partira de l’origine.`,
      `La cliente habite à ${x} secondes de vélo. Place le point de la droite d’abscisse ${x} : tape son ordonnée, la droite partira de l’origine.`,
    );
    lines[`gps-pile-${x}`] = line(
      `Le point de coordonnées ${x} et ${G.a * x} est sur la droite de d de x égale ${G.a} x : le colis est livré. Dis-moi pourquoi.`,
      `Le point $(${x}\\,;${G.a * x})$ est sur la droite de $d(x) = ${G.a}x$ : le colis est livré. Dis-moi pourquoi.`,
    );
  });
  X.rivals.list.forEach((r) => {
    lines[`convoy-first-${r.name}`] = line(
      `${r.name}, de notre équipe, va te passer un colis en roulant. Règle ton régulateur sur sa vitesse : tire le bout rond de ta droite, regarde s’il passe par son point, essaie autant de fois que tu veux.`,
      `${r.name}, de notre équipe, va te passer un colis en roulant. Règle ton régulateur sur SA vitesse : tire le bout rond de ta droite, regarde s’il passe par son point, essaie autant de fois que tu veux.`,
    );
    lines[`convoy-next-${r.name}`] = line(
      `Relais avec ${r.name}. Cette fois, pas de droite à tirer : calcule ta vitesse, tape-la, pars.`,
      `Relais avec ${r.name}. Cette fois, pas de droite à tirer : calcule ta vitesse, tape-la, pars.`,
    );
    lines[`convoy-side-${r.name}`] = line(
      `Côte à côte : ${r.name} te passe le colis. Vos deux droites n’en font qu’une. Comment as-tu trouvé ta vitesse ?`,
      `Côte à côte : ${r.name} te passe le colis. Vos deux droites n’en font qu’une. Comment as-tu trouvé ta vitesse ?`,
    );
    lines[`convoy-done-${r.name}`] = line(
      `Côte à côte : ${r.name} te passe le colis. Ta vitesse était la bonne. Mais que veut dire ce nombre ?`,
      `Côte à côte : ${r.name} te passe le colis. Ta vitesse était la bonne. Mais que veut dire ce nombre ?`,
    );
  });
  const K = X.crepe;
  K.needs.forEach((need) => {
    lines[`crepe-test-${need}`] = line(
      `Lou : il me faut ${need} grammes de farine pour la pâte. Combien de louches ? Calcule avant de verser.`,
      `Lou : « Il me faut ${need} g de farine pour la pâte. Combien de louches ? » Calcule avant de verser.`,
    );
    lines[`crepe-pile-${need}`] = line(
      `${need / K.per} louches : ${need} grammes pile. Lou lance les crêpes ! Dis-moi comment tu as trouvé.`,
      `${need / K.per} louches : ${need} g pile. Lou lance les crêpes ! Dis-moi comment tu as trouvé.`,
    );
  });
  ['Exact.', 'Voilà.'].forEach((lead, k) => {
    lines[`crepe-bowl-${k ? 'after' : 'first'}`] = line(
      `${lead} Avec zéro louche, la balance affichait déjà le bol. À toi de régler la balance pour que zéro louche donne zéro gramme : le bol, la tare, tout est à toi.`,
      `${lead} Avec 0 louche, la balance affichait déjà le bol. À toi de régler la balance pour que 0 louche donne 0 g — le bol, la TARE, tout est à toi.`,
    );
  });

  // ── the plan of 2026-12-07: the five beats of the GPS, the convoy and the crêperie ──
  const de = (name) => (/^[aeiouyéèêàâîôûh]/i.test(name) ? `d’${name}` : `de ${name}`);
  const who = X.rivals.list[2] ?? X.rivals.list[0]; // the teammate whose point is misplaced (the GPS)
  const half = G.yMax / 2;
  Object.assign(lines, {
    'gps-common': same('Regarde les droites de tes trajets réguliers. Qu’ont-elles toutes en commun ?'),
    'gps-common-ok': same(
      'Oui : des points alignés avec l’origine. C’est la représentation graphique d’une fonction linéaire.',
    ),
    'gps-common-why1': same(G.common[1].why),
    'gps-common-why2': same(G.common[2].why),
    'gps-because-ok': same(`Oui : sur cette droite, l’ordonnée est toujours ${G.a} fois l’abscisse.`),
    'gps-rev-empty': same('Tape l’abscisse du point : un nombre de secondes.'),
    'gps-trap': same(
      `${mate.name} roule à ${G.a} mètres par seconde, lui aussi, mais il part avec ${G.head} mètres d’avance. Pose la règle sur ses points.`,
    ),
    'gps-trap-ask': same(
      `La règle tient : ses points sont alignés. Alors : la distance ${de(mate.name)} est-elle une fonction linéaire du temps ?`,
    ),
    'gps-trap-ok': same('Exact : une droite qui ne passe pas par l’origine n’est pas celle d’une fonction linéaire.'),
    'gps-trap-why1': same(G.trapChoices[1].why),
    'gps-trap-why2': line('Même vitesse, oui. Mais regarde sa distance à zéro seconde.', G.trapChoices[2].why),
    'gps-mate-ok': same(
      'Oui : l’abscisse d’abord, l’ordonnée ensuite. Glisse son point à la bonne place, puis valide.',
    ),
    'gps-mate-fixed': same(`Point corrigé : ${who.name} te remercie. Maintenant, rédige-le comme au brevet.`),
  });
  G.asks.forEach((x) => {
    lines[`gps-est-${x}`] = same(
      `La cliente habite à ${x} secondes de vélo. Avant de calculer : son point sera-t-il au-dessus ou au-dessous de la ligne des ${half} mètres ?`,
    );
    const [, inv, add] = G.because(G.a, x);
    lines[`gps-because-inv-${x}`] = same(inv.why);
    lines[`gps-because-add-${x}`] = line(
      `${x} plus ${G.a} égale ${x + G.a} : ton point est bien plus haut que ${x + G.a}.`,
      add.why,
    );
  });
  G.targets.forEach((y) => {
    lines[`gps-rev-${y}`] = same(
      `Un client habite à ${y} mètres. Quelle est l’abscisse du point de la droite d’ordonnée ${y} ? Calcule, puis place-le.`,
    );
    lines[`gps-rev-ok-${y}`] = line(
      `Le point de coordonnées ${y / G.a} et ${y} : ${y / G.a} est l’antécédent de ${y}. Sur le graphique, on part de l’ordonnée et on lit l’abscisse.`,
      `Le point $(${y / G.a}\\,;${y})$ : ${y / G.a} est l’antécédent de ${y}. Sur le graphique, on part de l’ordonnée et on lit l’abscisse.`,
    );
  });
  G.swaps.forEach((x) => {
    lines[`gps-mate-${x}`] = same(
      `${who.name} devait placer le point de la droite d’abscisse ${x}. Regarde le point qu’elle a placé. Qu’a-t-elle fait ?`,
    );
    const [, forgot, added] = G.mate(G.a, x);
    lines[`gps-mate-forgot-${x}`] = line(
      `Sans multiplier, elle aurait placé le point de coordonnées ${x} et ${x}.`,
      forgot.why,
    );
    lines[`gps-mate-added-${x}`] = line(
      `En ajoutant ${G.a}, elle aurait placé le point de coordonnées ${x} et ${x + G.a}.`,
      added.why,
    );
  });

  const C = X.rivals;
  Object.assign(lines, {
    'convoy-rule-ok': same(
      'Oui : le coefficient, c’est la distance divisée par le temps. Maintenant le test, sans droite à tirer.',
    ),
    'convoy-because-ok': line(
      'Oui : le coefficient, c’est ce que la fonction donne pour un.',
      'Oui : le coefficient, c’est ce que la fonction donne pour 1.',
    ),
    'convoy-unit-empty': same('Tape l’ordonnée du point : un nombre de mètres.'),
    'convoy-trap-ok': same('Exact : pas de quotient constant, pas de coefficient. Sa vitesse a changé en route.'),
    'convoy-trap-why1': line(
      `Avec a égale ${C.trap[0][1] / C.trap[0][0]}, à ${C.trap[1][0]} secondes elle serait à ${(C.trap[0][1] / C.trap[0][0]) * C.trap[1][0]} mètres : son deuxième point est à ${C.trap[1][1]} mètres.`,
      C.trapChoices(C.trap)[1].why,
    ),
    'convoy-trap-why2': same(C.trapChoices(C.trap)[2].why),
    'convoy-mate': same(`${mate.name} a calculé son coefficient à la main, et il s’est trompé. Qu’a-t-il fait ?`),
    'convoy-mate-ok': same('Oui : il a divisé à l’envers. Écris le bon coefficient.'),
    'convoy-mate-why2': line('Son calcul porte un signe divisé, pas un signe fois.', C.mate(0)[2].why),
    'convoy-fix-empty': same('Tape le coefficient : un nombre de mètres par seconde.'),
    'convoy-fixed': same(`Calcul corrigé : ${mate.name} te remercie. Maintenant, rédige-le comme au brevet.`),
  });
  mate.pairs.forEach(([t]) => {
    lines[`convoy-mate-why1-${t}`] = same(C.mate(t)[1].why);
  });
  C.list.forEach((r) => {
    const a = r.pairs[0][1];
    lines[`convoy-unit-${r.name}`] = line(
      `Voici toute la droite ${de(r.name)}. Quelle est l’ordonnée de son point d’abscisse un ?`,
      `Voici toute la droite ${de(r.name)}. Quelle est l’ordonnée de son point d’abscisse 1 ?`,
    );
    lines[`convoy-unit-ok-${a}`] = line(
      `Oui : le point de coordonnées un et ${a}. L’image de un, c’est le coefficient : on le lit sur la droite à l’abscisse un.`,
      `Oui : le point $(1\\,;${a})$. L’image de 1, c’est le coefficient : on le lit sur la droite à l’abscisse 1.`,
    );
    lines[`convoy-because-time-${r.name}`] = line(
      `Il ne faut pas ${a} secondes pour un mètre : en une seconde, ${r.name} fait déjà plusieurs mètres.`,
      C.because(r.name, 0, 0, a)[1].why,
    );
    lines[`convoy-trap-${r.name}`] = same(
      `${r.name} a noté deux points de passage. Tire le bout rond de ta droite : fais-la passer par le premier, puis par le second.`,
    );
    lines[`convoy-trap-ask-${r.name}`] = same(
      `Deux points, deux droites différentes. Alors : la distance ${de(r.name)} est-elle une fonction linéaire du temps ?`,
    );
    r.pairs.forEach(([t, k]) => {
      const d = t * k;
      const [, inv, undo] = C.rule(r.name, t, d);
      lines[`convoy-rule-inv-${r.name}-${t}`] = line(
        `${t} divisé par ${d} est plus petit que un : à cette vitesse, tu serais resté loin derrière ${r.name}.`,
        inv.why,
      );
      lines[`convoy-rule-undo-${r.name}-${t}`] = line(
        `${d} moins ${t} égale ${d - t} : à ${d - t} mètres par seconde, tu aurais filé loin devant ${r.name}.`,
        undo.why,
      );
      lines[`convoy-because-point-${r.name}-${t}`] = line(
        `Le point de passage est à ${d} mètres, au bout de ${t} secondes : ce n’est pas ce que dit ton régulateur.`,
        C.because(r.name, t, d, k)[2].why,
      );
    });
  });

  Object.assign(lines, {
    'crepe-because-ok': same('Oui : on connaît la masse, on cherche le nombre de louches. On résout une équation.'),
    'crepe-because-why2': line(
      `Retirer ${K.per} grammes, c’est retirer une louche : cela ne compte pas les louches.`,
      K.because(K.per, 0)[2].why,
    ),
    'crepe-mass-empty': same('Tape la masse que tu prévois : un nombre de grammes.'),
    'crepe-note-why1': line(
      `Une louche de trop ferait ${K.per} grammes de plus : l’écart est bien plus grand.`,
      K.note(K.per)[1].why,
    ),
    'crepe-note-why2': line(
      `Une louche oubliée ferait ${K.per} grammes de moins : ici, la balance affiche trop.`,
      K.note(K.per)[2].why,
    ),
  });
  K.needs.forEach((need) => {
    lines[`crepe-est-${need}`] = same(
      `Lou a besoin de ${need} grammes de farine. Avant de calculer : faudra-t-il moins de 14 louches, ou 14 et plus ?`,
    );
    lines[`crepe-because-why1-${need}`] = line(
      `m de ${need} serait la masse de ${need} louches : ici, ${need} est une masse, pas un nombre de louches.`,
      K.because(K.per, need)[1].why,
    );
  });
  K.pours.forEach((n) => {
    lines[`crepe-mass-${n}`] = same(
      `Dans l’autre sens : Lou verse ${n} louches d’un coup. Quelle masse la balance affichera-t-elle ? Calcule, puis verse.`,
    );
    lines[`crepe-mass-ok-${n}`] = line(
      `${n} louches : ${n * K.per} grammes. Tu viens de calculer m de ${n}, l’image de ${n}.`,
      `${n} louches : ${n * K.per} g. Tu viens de calculer $m(${n})$, l’image de ${n}.`,
    );
  });
  K.notes.forEach((n) => {
    lines[`crepe-note-${n}`] = same(
      `Lou a noté dans son carnet : ${n} louches, ${n * K.per + K.bowl} grammes de farine. Regarde sa balance : qu’a-t-elle fait ?`,
    );
    lines[`crepe-note-ok-${n}`] = same(
      `Oui : le bol était compté avec la farine. Refais sa pesée : la balance doit afficher la farine seule, pour ${n} louches.`,
    );
    lines[`crepe-note-fixed-${n}`] = line(
      `${n} louches : ${n * K.per} grammes de farine. Le carnet de Lou est corrigé. Maintenant, rédige-le comme au brevet.`,
      `${n} louches : ${n * K.per} g de farine. Le carnet de Lou est corrigé. Maintenant, rédige-le comme au brevet.`,
    );
  });

  // ── the plan of 2026-12-07: the opening question, the depot, the last round's parts 2 and 3 ──
  const H = X.hook;
  const D = X.depot;
  const Q = X.rush;
  Object.assign(lines, {
    'hook-ask': line(
      'Radio du dépôt. Lou attend sa farine dans 150 secondes, à 720 mètres d’ici. Ton vélo roule à 6 mètres par seconde. Tu y seras à temps ?',
      H.ask,
    ),
    'hook-after': same(H.after),
    'close-right': line(
      'Oui : 120 secondes suffisent, et Lou attend 150 secondes. Ce soir, tu ne devines plus : tu le prouves.',
      H.closeRight,
    ),
    'depot-faces': same(
      'Au dépôt, chaque commande montre un seul visage d’une fonction. Tire le bout rond de ta droite, ou tape ton coefficient : tes quatre visages bougent ensemble.',
    ),
    'depot-faces-next': same('Commande suivante : un autre visage. Règle ta fonction.'),
    'depot-faces-range': same('Tape un coefficient entier, de 1 à 10.'),
    'depot-faces-first': same('Règle d’abord ta fonction : tire le bout rond de ta droite, ou tape ton coefficient.'),
    'depot-faces-ok': same('Commande prête : formule, tableau, droite et phrase disent la même chose.'),
    'depot-faces-done': same('Trois commandes prêtes. Une même fonction : quatre façons de la dire.'),
    'depot-sort': same(
      'Six colis à ranger. Glisse chacun sur son étagère : fonction linéaire, ou pas. Puis dis-moi le signe qui te l’a montré.',
    ),
    'depot-sort-hint-linear': same(D.hintLinear),
    'depot-sort-hint-not': same(D.hintNot),
    'depot-sort-done': same('Six colis rangés. Deux signes à retenir : zéro donne zéro, et le quotient ne change pas.'),
    'depot-copy': same(
      `${mate.name} a rédigé cette réponse, et une ligne est fausse. Tu es le correcteur : clique sur la ligne fausse.`,
    ),
    'depot-copy-after': same('Cette ligne recopie un résultat : l’erreur est née plus haut.'),
    'depot-copy-fine': same(D.lineRight),
    'depot-copy-said-additive': line(
      'Oui : quatre x veut dire quatre fois x, pas quatre plus x. Écris le bon résultat.',
      D.copies[0].said,
    ),
    'depot-copy-said-inverse': same(D.copies[1].said),
    'depot-copy-said-undo': line(
      'Oui : pour défaire fois 40, on divise par 40. Écris le bon nombre de louches.',
      D.copies[2].said,
    ),
    'depot-copy-empty': same('Tape le résultat corrigé : un nombre.'),
    'depot-copy-fixed': same(
      `Copie corrigée : ${mate.name} te remercie. Le dépôt est en ordre : place à la dernière tournée.`,
    ),
    'rush-sort': same('Deuxième partie : le tri. Linéaire, ou pas ? Puis la raison.'),
    'rush-sort-why': same('Oui. Et pourquoi ?'),
    'rush-sort-hint-linear': same(Q.sortHint.linear),
    'rush-sort-hint-not': same(Q.sortHint.not),
    'rush-sort-why-0': line('Cinq x plus deux contient aussi un x : cela ne suffit pas.', Q.sort[0].reasons[1].why),
    'rush-sort-why-1': same(Q.sort[1].reasons[1].why),
    'rush-sort-why-2': same(Q.sort[2].reasons[1].why),
    'rush-sort-why-3': line(
      'Chaque séance coûte toujours 4 euros : cherche ce que l’on paie avant la première.',
      Q.sort[3].reasons[1].why,
    ),
    'rush-problem': same('Troisième partie : le problème du début de soirée. Rédige-le comme au brevet.'),
  });
  D.sort.forEach((p) => {
    lines[`depot-sign-${p.id}`] = same(p.signs[1].why);
  });

  // ── the last round: every question and every reason of a wrong parcel it can show ──
  Object.entries(rushLines(X.rush.kinds)).forEach(([id, l]) => {
    if (![...Object.values(lines)].some((o) => o.screen === l.screen)) lines[id] = l;
  });

  // ── the four windows: played by name when a window opens (the idea) and by its ▶ (each block) ──
  Object.entries(WINDOWS).forEach(([key, w]) =>
    Object.entries(w).forEach(([part, say]) => {
      lines[`win-${key}-${part}`] = line(say);
    }),
  );

  // `dir`: the lesson's folder under `public/sounds/ligne-express/voice/` (a world serves several lessons)
  // `pronounce`: what the voice says wrong, respelled when it SPEAKS — the ear still compares with `say`. Empty for
  // Google's Puck until a slip is heard; Piper's were « deux x » → « deux ix », « Kenji » → « Kènndji », « borne A
  // pendant » → « borne ha pendant », « Essaie une » → « Essaye une » (each checked with Whisper, 2026-12-07).
  const pronounce = [];
  return { model: 'cloud-tts', voice: 'fr-FR-Chirp3-HD-Puck', style: '', dir: 'fonction-lineaire', pronounce, lines };
}
