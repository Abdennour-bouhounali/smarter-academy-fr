/**
 * Lesson 5 — « Vers le brevet — Développer et factoriser »: the unit's LAST lesson, a RAPID REVISION of the whole unit
 * (the owner's definition, 2026-11-26: revise fast — the idea, the rule, the trap, the words, one twenty-second
 * manipulation per lesson — two solved exercises, a six-question quiz; not a place to study anything new).
 * It adds the final chest: five locks, one gesture of the unit each, and one whole exam exercise.
 */
import { mount, $, G, html, line, zero, chest, good, bad, done, setSolver, wait, SFX } from './core.js';
import { S, many, flipper, cutter, canceller, namer, cheater } from './gestures.js';
import { quiz, brevet, fiche } from './panels.js';

/** One lesson of the unit on ONE screen: the idea, the rule, the trap, the words — then « à la main ». */
function recap({ n, title, idea, rule, trap, words }) {
  zero(`Leçon ${n} en un écran. Lis, puis refais le geste : vingt secondes.`, n);
  html(`<div class="panel full"><div class="fiche" style="grid-template-columns:1fr 1fr">
    <div class="col"><section style="flex:1"><h4>L’idée</h4><p style="font-size:1.08rem">${idea}</p></section>
      <section><h4>La règle</h4>${rule.map((r) => `<div class="r"><b>${r}</b></div>`).join('')}</section></div>
    <div class="col"><section><h4>Le piège</h4><p style="font-size:1.05rem">${trap}</p></section>
      <section style="flex:1"><h4>Les mots</h4>${words.map(([w, d]) => `<p><b>${w}</b> : ${d}</p>`).join('')}</section>
      <button class="big go" id="rgo">À la main ▸</button></div></div></div>`);
  const go = () => !G.busy && done('', { quiet: true });
  $('rgo').onclick = go;
  setSolver(async () => go());
  line(`Leçon ${n} · ${title}`);
}

/** A solved exercise he reads ACTIVELY: at each line of the solution he chooses the next line among two or three. */
function solved({ title, statement, steps }) {
  let at = 0;
  zero('Un exercice résolu. À chaque ligne, choisis la suite : tu relis en cherchant.', steps.length);
  const draw = () => {
    const s = steps[at];
    const opts = s ? s.o.map((t, k) => ({ t, ok: k === s.a })).sort(() => Math.random() - 0.5) : [];
    html(`<div class="panel full sheet"><div class="tag">EXERCICE RÉSOLU</div><h3>${title}</h3><p>${statement}</p>
      <div style="display:flex;flex-direction:column;gap:6px;margin-top:4px">${steps
        .slice(0, at)
        .map(
          (p) =>
            `<div class="expr" style="justify-content:flex-start;font-size:1.2rem">${p.o[p.a]}<span style="font-size:.85rem;color:var(--soft);font-weight:600">  ${p.say}</span></div>`,
        )
        .join('')}</div>
      ${s ? `<p style="margin-top:6px"><b>${s.q}</b></p><div class="opts" style="justify-content:flex-start">${opts.map((o) => `<button class="big" data-ok="${o.ok ? 1 : 0}" style="font-size:1.1rem;min-width:0">${o.t}</button>`).join('')}</div>` : ''}</div>`);
    document.querySelectorAll('#html .opts .big').forEach(
      (b) =>
        (b.onclick = () => {
          if (G.busy || b.disabled) return;
          if (b.dataset.ok === '1') {
            good();
            SFX.pop();
            at++;
            chest(steps.length - at);
            if (at === steps.length) {
              draw();
              return done('Exercice relu jusqu’au bout, ligne par ligne.');
            }
            draw();
          } else {
            b.classList.add('wrong');
            b.disabled = true;
            bad(s.why);
          }
        }),
    );
  };
  setSolver(async () => {
    while (!G.busy) {
      document.querySelector('#html [data-ok="1"]')?.click();
      await wait(350);
    }
  });
  draw();
  line(title);
}

const LESSON = {
  id: 'l5',
  n: 5,
  title: 'Vers le brevet',
  tagline: 'Développer et factoriser : toute l’unité, vite',
  world: 'Le chantier des dalles',
  hello:
    'Dernière ligne droite : on ne découvre plus rien, on révise tout, vite. Quatre écrans, deux exercices, un quiz… et le coffre.',
  goals: [
    'retrouver en un coup d’œil les règles de l’unité',
    'refaire chaque geste en vingt secondes',
    'traiter un exercice de brevet entier',
  ],
  steps: [
    {
      id: 'r1',
      name: 'L’opposé',
      icon: '①',
      gesture: 'lire · retourner',
      text: 'Leçon 1 en un écran, puis un retour à la main.',
      bravo: 'Chaque terme change de signe : c’est en place.',
      rounds: [
        () =>
          recap({
            n: 1,
            title: 'L’opposé et les parenthèses',
            idea: 'Annuler une commande, c’est lui ajouter son opposé : chaque dalle rencontre sa dalle retournée, il ne reste rien.',
            rule: ['−(a + b) = −a − b', 'a − (b − c) = a − b + c', '−k(a − b) = −ka + kb'],
            trap: 'Changer le signe du PREMIER terme seulement : −(2x + 3) n’est pas −2x + 3.',
            words: [
              ['opposé', 'ce qui, ajouté, donne 0'],
              ['réduire', 'regrouper les termes de même sorte'],
            ],
          }),
        () =>
          flipper([S('strip'), ...many(2, 'unit', true)], [false, true, true], 'Vingt secondes : l’opposé de x − 2.'),
      ],
    },
    {
      id: 'r2',
      name: 'Quatre produits',
      icon: '②',
      gesture: 'lire · couper',
      text: 'Leçon 2 en un écran, puis deux coups de ciseau.',
      bravo: 'Chaque terme multiplie chaque terme.',
      rounds: [
        () =>
          recap({
            n: 2,
            title: 'Développer un produit de deux sommes',
            idea: 'Une terrasse de x + 3 sur x + 2 se coupe en quatre morceaux : un x², des bandes x, des dalles 1. Quatre produits, quel que soit x.',
            rule: ['(a + b)(c + d) = ac + ad + bc + bd', '(x − 3)(x + 2) = x² − x − 6'],
            trap: 'Oublier les deux produits du milieu : (x + 3)(x + 2) n’est pas x² + 6.',
            words: [
              ['développer', 'transformer un produit en somme'],
              ['contrôler', 'remplacer x par un nombre des deux côtés'],
            ],
          }),
        () => cutter(['x', 1], ['x', 1, 1, 1], 2, 'Vingt secondes : coupe x + 1 sur x + 3, sans coupe de trop.'),
      ],
    },
    {
      id: 'r3',
      name: 'Les carrés',
      icon: '③',
      gesture: 'lire · nommer',
      text: 'Leçon 3 en un écran, puis a et b à nommer.',
      bravo: 'a et b trouvés : la factorisation s’écrit toute seule.',
      rounds: [
        () =>
          recap({
            n: 3,
            title: 'La différence de deux carrés',
            idea: 'Un carré de côté a, troué d’un carré de côté b : ce qui reste se range en UN rectangle de a + b sur a − b.',
            rule: ['a² − b² = (a + b)(a − b)', '(a + b)² = a² + 2ab + b²', '(a − b)² = a² − 2ab + b²'],
            trap: 'Prendre l’aire pour le côté : dans 4x² − 49, a = 2x et b = 7 (pas 4x, pas 49). Et (a + b)² n’est pas a² + b².',
            words: [
              ['factoriser', 'transformer une somme en produit'],
              ['identité', 'une égalité vraie pour toutes les valeurs'],
            ],
          }),
        () =>
          namer({
            expr: 'x² − 16',
            t1: 'x²',
            t2: '16',
            A: 'x',
            B: '4',
            chips: ['16', 'x', '8', '4', 'x²', '2'],
            result: '(x + 4)(x − 4)',
            intro: 'Vingt secondes : factorise x² − 16.',
          }),
      ],
    },
    {
      id: 'r4',
      name: 'Prouver',
      icon: '④',
      gesture: 'lire · démasquer',
      text: 'Leçon 4 en un écran, puis un tricheur à démasquer.',
      bravo: 'Un contre-exemple suffit ; mille exemples ne prouvent rien.',
      rounds: [
        () =>
          recap({
            n: 4,
            title: 'Prouver avec des lettres',
            idea: 'Un programme de calcul s’écrit avec une lettre. Deux programmes sont TOUJOURS égaux si leurs expressions, développées et réduites, sont les mêmes.',
            rule: [
              'des essais ne prouvent pas',
              'un contre-exemple suffit à réfuter',
              'n + (n + 1) + (n + 2) = 3(n + 1)',
            ],
            trap: 'Oublier la parenthèse : « ajouter 3 puis multiplier par 2 », c’est 2(x + 3), pas 2x + 3.',
            words: [
              ['conjecture', 'ce qu’on pense vrai, pas encore prouvé'],
              ['contre-exemple', 'un cas où l’affirmation ne marche pas'],
            ],
          }),
        () =>
          cheater({
            fl: '(x + 2)²',
            gl: 'x² + 4',
            f: (x) => (x + 2) ** 2,
            g: (x) => x * x + 4,
            intro: 'Vingt secondes : démasque-le. Attention, x = 0 ne prouve rien.',
          }),
      ],
    },
    {
      id: 'ex',
      name: 'Deux exercices résolus',
      icon: '✍',
      gesture: 'choisir la ligne suivante',
      text: 'Deux exercices corrigés : à chaque ligne, c’est toi qui choisis la suite.',
      bravo: 'Tu sais relire une solution en la refaisant.',
      rounds: [
        () =>
          solved({
            title: 'Développer et réduire',
            statement: 'Développe et réduis <b>A = (x + 4)(x − 3) − (x² − 5)</b>.',
            steps: [
              {
                q: 'D’abord, développe le produit (x + 4)(x − 3).',
                o: ['x² − 3x + 4x − 12', 'x² − 12', 'x² + 4x − 3x + 12'],
                a: 0,
                say: 'quatre produits',
                why: 'Il y a quatre produits : x·x, x·(−3), 4·x et 4·(−3) = −12.',
              },
              {
                q: 'Puis supprime la parenthèse précédée du moins.',
                o: ['x² + x − 12 − x² + 5', 'x² + x − 12 − x² − 5', 'x² + x − 12 + x² − 5'],
                a: 0,
                say: 'chaque terme change de signe',
                why: 'L’opposé de x² − 5 est −x² + 5 : les DEUX signes changent.',
              },
              {
                q: 'Enfin, réduis.',
                o: ['A = x − 7', 'A = 2x² + x − 7', 'A = x − 17'],
                a: 0,
                say: 'x² − x² = 0 et −12 + 5 = −7',
                why: 'x² et −x² s’annulent ; il reste x, puis −12 + 5 = −7.',
              },
            ],
          }),
        () =>
          solved({
            title: 'Factoriser, puis calculer',
            statement: 'On donne <b>E = (x + 5)² − 9</b>. Factorise E, puis calcule E pour x = −2.',
            steps: [
              {
                q: 'E est une différence de deux carrés a² − b². Qui sont a et b ?',
                o: ['a = x + 5 et b = 3', 'a = x + 5 et b = 9', 'a = x et b = 3'],
                a: 0,
                say: '9 = 3²',
                why: 'b² = 9, donc b = 3 ; et a² = (x + 5)², donc a = x + 5.',
              },
              {
                q: 'Écris (a + b)(a − b).',
                o: ['(x + 5 + 3)(x + 5 − 3)', '(x + 5 + 9)(x + 5 − 9)', '(x + 8)(x − 8)'],
                a: 0,
                say: 'a + b et a − b',
                why: 'On ajoute b = 3 d’un côté, on le retire de l’autre.',
              },
              {
                q: 'Réduis chaque facteur.',
                o: ['E = (x + 8)(x + 2)', 'E = (x + 8)(x − 2)', 'E = (x + 2)(x − 8)'],
                a: 0,
                say: '5 + 3 = 8 et 5 − 3 = 2',
                why: '5 + 3 = 8, et 5 − 3 = 2 : les deux facteurs ont un plus.',
              },
              {
                q: 'Calcule E pour x = −2 avec la forme factorisée.',
                o: ['E = 6 × 0 = 0', 'E = 10 × 4 = 40', 'E = −6 × 0 = 0'],
                a: 0,
                say: 'un facteur nul : produit nul',
                why: '−2 + 8 = 6 et −2 + 2 = 0 : le produit vaut 0.',
              },
            ],
          }),
      ],
    },
    {
      id: 'quiz',
      name: 'Le quiz',
      icon: '⚡',
      gesture: 'toucher',
      text: 'Six questions sur toute l’unité.',
      bravo: 'Six sur six : l’unité tient debout.',
      rounds: [
        () =>
          quiz({
            title: 'Quiz de l’unité',
            intro: 'Six questions, une par piège de l’unité.',
            bravo: 'Les six pièges sont déjoués.',
            items: [
              {
                q: '−(3x − 4)',
                o: ['−3x + 4', '−3x − 4', '3x + 4'],
                a: 0,
                why: 'Chaque terme change de signe : −4 devient + 4.',
              },
              {
                q: '8x − (2x + 5)',
                o: ['6x − 5', '6x + 5', '10x − 5'],
                a: 0,
                why: '8x − 2x − 5 : le + 5 de la parenthèse devient − 5.',
              },
              {
                q: '(x + 2)(x + 6)',
                o: ['x² + 8x + 12', 'x² + 12', 'x² + 12x + 8'],
                a: 0,
                why: 'Quatre produits : x², 6x, 2x et 12.',
              },
              {
                q: '(x − 5)²',
                o: ['x² − 10x + 25', 'x² − 25', 'x² − 5x + 25'],
                a: 0,
                why: 'a² − 2ab + b² : le terme du milieu est −2 × x × 5.',
              },
              {
                q: '9x² − 4',
                o: ['(3x + 2)(3x − 2)', '(9x + 2)(9x − 2)', '(3x − 2)²'],
                a: 0,
                why: 'a = 3x car (3x)² = 9x², et b = 2.',
              },
              {
                q: '« Ajouter 4, puis multiplier par 3 »',
                o: ['3(x + 4)', '3x + 4', 'x + 12'],
                a: 0,
                why: 'Multiplier par 3 agit sur TOUT le résultat : il faut la parenthèse.',
              },
            ],
          }),
      ],
    },
    {
      id: 'coffre',
      name: 'Le coffre',
      icon: '🗝',
      gesture: 'tous les gestes',
      key: { name: 'le coffre du carreleur', rule: 'développer · réduire · factoriser · contrôler' },
      text: 'Cinq serrures, cinq gestes de l’unité. Aucune aide.',
      bravo: 'Le coffre est ouvert : tu es maître carreleur.',
      rounds: [
        () => cutter(['x', 1, 1], ['x', 1, 1, 1, 1], 2, 'Serrure 1 : coupe x + 2 sur x + 4.'),
        () =>
          flipper(
            [S('sq'), ...many(2, 'strip', true), S('unit')],
            [false, true, true, false],
            'Serrure 2 : l’opposé de x² − 2x + 1.',
          ),
        () => canceller(1, -1, 'Serrure 3 : réduis x + 1 sur x − 1. Tiens, tiens…'),
        () =>
          namer({
            expr: '9x² − 25',
            t1: '9x²',
            t2: '25',
            A: '3x',
            B: '5',
            chips: ['9x', '5', '25', '3x', 'x', '12,5'],
            result: '(3x + 5)(3x − 5)',
            intro: 'Serrure 4 : factorise 9x² − 25.',
          }),
        () =>
          cheater({
            fl: '(x − 1)²',
            gl: 'x² − 1',
            f: (x) => (x - 1) ** 2,
            g: (x) => x * x - 1,
            xs: [1, 0, 2, 3, -1],
            intro: 'Dernière serrure : un tricheur. Une valeur le sauve… trouve celle qui le démasque.',
          }),
      ],
    },
    {
      id: 'brevet',
      name: 'Sujet de brevet',
      icon: '🎓',
      gesture: 'écrire',
      text: 'Un exercice entier, comme le jour de l’épreuve.',
      bravo: 'Un exercice de brevet complet, sans une erreur de signe.',
      rounds: [
        () =>
          brevet({
            title: 'Deux programmes de calcul',
            source: 'Vers le brevet',
            statement:
              '<b>Programme A</b> : choisir un nombre ; ajouter 3 ; élever le résultat au carré ; soustraire 9.<br><b>Programme B</b> : choisir un nombre ; ajouter 6 ; multiplier le résultat par le nombre de départ.',
            parts: [
              {
                q: 'Quel résultat donne le programme A si on choisit 2 ?',
                template: ['A donne ', { a: 16 }],
                help: '2 + 3 = 5 ; 5² = 25 ; 25 − 9 = 16.',
                ok: '(2 + 3)² − 9 = 16',
              },
              {
                q: 'Et le programme B avec −1 ?',
                template: ['B donne ', { a: -5 }],
                help: '−1 + 6 = 5 ; 5 × (−1) = −5.',
                ok: '(−1 + 6) × (−1) = −5',
              },
              {
                q: 'On note x le nombre choisi. Développe et réduis l’expression du programme A : (x + 3)² − 9.',
                template: ['A = x² + ', { a: 6 }, 'x + ', { a: 0 }],
                help: '(x + 3)² = x² + 6x + 9, puis 9 − 9 = 0.',
                ok: 'A = x² + 6x',
              },
              {
                q: 'Développe l’expression du programme B : x(x + 6). Les deux programmes donnent-ils toujours le même résultat ?',
                template: [
                  'B = x² + ',
                  { a: 6 },
                  'x, donc : ',
                  { a: 'toujours égaux', o: ['toujours égaux', 'pas toujours'] },
                ],
                help: 'x × x = x² et x × 6 = 6x : compare avec A.',
                ok: 'A = B = x² + 6x pour tout x',
              },
            ],
          }),
      ],
    },
    {
      id: 'fiche',
      name: 'La fiche de l’unité',
      icon: '📄',
      auto: true,
      text: 'Toute l’unité sur une page.',
      rounds: [
        () =>
          fiche({
            rules: [
              { rule: '−(a + b) = −a − b', name: 'opposé', ex: '−(2x + 3) = −2x − 3' },
              {
                rule: '(a + b)(c + d) = ac + ad + bc + bd',
                name: 'double distributivité',
                ex: '(x + 3)(x + 2) = x² + 5x + 6',
              },
              {
                rule: 'a² − b² = (a + b)(a − b)',
                name: 'différence de deux carrés',
                ex: '4x² − 49 = (2x + 7)(2x − 7)',
              },
              {
                rule: '(a ± b)² = a² ± 2ab + b²',
                name: 'carré d’une somme, d’une différence',
                ex: '(x − 5)² = x² − 10x + 25',
              },
            ],
            example: ['E = (x + 5)² − 9', '= (x + 5 + 3)(x + 5 − 3)', '= (x + 8)(x + 2)'],
            traps: [
              'Un moins devant une parenthèse change TOUS les signes.',
              '(a + b)² n’est pas a² + b² : il manque 2ab.',
              'Un exemple ne prouve pas ; un contre-exemple réfute.',
            ],
            words: [
              ['développer', 'produit → somme'],
              ['factoriser', 'somme → produit'],
              ['réduire', 'regrouper les termes de même sorte'],
              ['conjecture', 'vrai sur des essais, pas encore prouvé'],
            ],
          }),
      ],
    },
  ],
};
mount(LESSON);
