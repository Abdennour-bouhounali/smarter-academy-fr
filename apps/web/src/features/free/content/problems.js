/**
 * TWO PROBLEMS FOR EACH CHAPTER, in the shape of part 2 of the ministry's reference papers: numbered questions that lean on
 * one another, one of them in bold (marked on its French). Each question has its hint and its correction. The stories come
 * from the platform's own bank; the questions were written again for the 2027 exam.
 */
const r = String.raw;
/** A question is `[text, hint, line, line…]`. */
const problem = (title, text, questions, figure) => ({
  title,
  text,
  figure,
  questions: questions.map(([question, hint, ...lines]) => ({ text: question, hint, lines })),
});

export const PROBLEMS = {
  'multiples-et-diviseurs': [
    problem(
      'Des boîtes de gâteaux',
      'Un pâtissier a 432 madeleines et 288 macarons. Il veut remplir des boîtes toutes identiques, en utilisant tous les gâteaux.',
      [
        [
          'Décomposer 432 et 288 en produits de facteurs premiers.',
          'Diviser par 2 tant que c’est possible, puis par 3.',
          r`$432 = 2^4 \times 3^3$ et $288 = 2^5 \times 3^2$.`,
        ],
        [
          'Peut-il remplir 32 boîtes ? **Détailler la justification.**',
          'Le nombre de boîtes doit diviser les deux nombres de gâteaux.',
          r`$432 \div 32 = 13{,}5$ : 32 ne divise pas 432. Il ne peut pas partager les madeleines en 32 boîtes identiques.`,
        ],
        [
          'Quel est le plus grand nombre de boîtes possible ?',
          'C’est le plus grand diviseur commun : prendre les facteurs premiers communs.',
          r`Le PGCD de 432 et 288 est $2^4 \times 3^2 = 144$ : il peut remplir 144 boîtes.`,
        ],
        [
          'Donner alors la composition d’une boîte.',
          'Partager chaque sorte de gâteau entre les boîtes.',
          r`$432 \div 144 = 3$ madeleines et $288 \div 144 = 2$ macarons.`,
        ],
      ],
    ),
    problem(
      'Le train et le car',
      r`Un train part toutes les 66 min et un car toutes les 90 min d’une même gare. Ils sont partis ensemble à 5 h 40.`,
      [
        [
          '**Donner la définition d’un multiple commun à 66 et 90.**',
          'Un multiple de 66 s’obtient en multipliant 66 par un entier.',
          'C’est un nombre entier qui est à la fois un multiple de 66 et un multiple de 90.',
        ],
        [
          'Décomposer 66 et 90 en produits de facteurs premiers.',
          'Les deux nombres sont pairs.',
          r`$66 = 2 \times 3 \times 11$ et $90 = 2 \times 3^2 \times 5$.`,
        ],
        [
          'Au bout de combien de minutes le train et le car repartent-ils ensemble pour la première fois ?',
          'Chercher le plus petit multiple commun : il contient tous les facteurs premiers, avec le plus grand exposant.',
          r`Le plus petit multiple commun non nul est $2 \times 3^2 \times 5 \times 11 = 990$ : au bout de 990 min.`,
        ],
        [
          'À quelle heure repartent-ils ensemble ?',
          r`Convertir 990 min en heures et minutes.`,
          r`$990 = 16 \times 60 + 30$ : 16 h 30 min après 5 h 40, il est 22 h 10.`,
        ],
      ],
    ),
  ],
  'developper-et-factoriser': [
    problem(
      'La terrasse et son bassin',
      r`Une terrasse carrée a pour côté $x$ mètres, avec $x$ plus grand que 3. Dans un coin, un bassin carré de 3 m de côté n’est pas dallé.`,
      [
        [
          r`Exprimer l’aire à daller en fonction de $x$.`,
          'C’est l’aire de la terrasse moins l’aire du bassin.',
          r`$x^2 - 3^2 = x^2 - 9$`,
        ],
        [
          'Factoriser cette expression.',
          'C’est une différence de deux carrés.',
          r`$x^2 - 9 = x^2 - 3^2 = (x - 3)(x + 3)$`,
        ],
        [
          r`**Proposer deux méthodes pour calculer l’aire à daller lorsque $x = 13$. Laquelle est la plus facile sans calculatrice ?**`,
          'Utiliser la forme développée, puis la forme factorisée.',
          r`Forme développée : $13^2 - 9 = 169 - 9 = 160$ m².`,
          r`Forme factorisée : $(13 - 3)(13 + 3) = 10 \times 16 = 160$ m². Elle donne un produit facile, sans calculer $13^2$.`,
        ],
        [
          r`Pour quelle valeur de $x$ l’aire à daller est-elle égale à 91 m² ?`,
          r`Écrire une équation avec $x^2$. Une longueur est positive.`,
          r`$x^2 - 9 = 91$ donne $x^2 = 100$, donc $x = 10$ m.`,
        ],
      ],
    ),
    problem(
      'La pelouse agrandie',
      r`Une pelouse carrée a pour côté $x$ mètres. On l’agrandit en un rectangle de $x + 3$ mètres sur $x + 5$ mètres.`,
      [
        [
          r`Développer et réduire $(x + 3)(x + 5)$.`,
          'Il y a quatre produits à écrire.',
          r`$x^2 + 5x + 3x + 15 = x^2 + 8x + 15$`,
        ],
        [
          r`En déduire l’aire de la partie ajoutée en fonction de $x$.`,
          'Enlever l’aire du carré de départ.',
          r`$x^2 + 8x + 15 - x^2 = 8x + 15$`,
        ],
        [r`Calculer cette aire pour $x = 6$.`, r`Remplacer $x$ par 6.`, r`$8 \times 6 + 15 = 63$ m².`],
        [
          r`On suppose que $x$ est un nombre entier. **Démontrer que l’aire ajoutée est toujours un nombre impair.**`,
          r`Un nombre impair s’écrit $2n + 1$, où $n$ est un entier.`,
          r`$8x + 15 = 2(4x + 7) + 1$ et $4x + 7$ est un entier : l’aire ajoutée est un nombre impair.`,
        ],
      ],
    ),
  ],
  'thales-et-triangles-semblables': [
    problem(
      'Deux câbles qui se croisent',
      r`Deux poteaux verticaux $[AB]$ et $[DC]$ sont plantés en $B$ et $C$ sur un sol horizontal, avec $AB = 3{,}2$ m et $DC = 4{,}8$ m. Deux câbles tendus $[AC]$ et $[BD]$ se croisent en $O$. Le câble $[AC]$ mesure 12 m.`,
      [
        [
          r`**Justifier que les droites $(AB)$ et $(DC)$ sont parallèles.**`,
          'Les deux poteaux sont verticaux et le sol est horizontal.',
          'Les deux poteaux sont perpendiculaires au sol. Deux droites perpendiculaires à une même droite sont parallèles.',
        ],
        [
          r`Montrer que $\dfrac{OA}{OC} = \dfrac{2}{3}$.`,
          r`Les droites $(AC)$ et $(BD)$ se coupent en $O$ : utiliser le théorème de Thalès.`,
          r`$(AB)$ et $(DC)$ sont parallèles. D’après le théorème de Thalès, $\dfrac{OA}{OC} = \dfrac{OB}{OD} = \dfrac{AB}{CD}$.`,
          r`$\dfrac{AB}{CD} = \dfrac{3{,}2}{4{,}8} = \dfrac{2}{3}$`,
        ],
        [
          r`En déduire la longueur $OA$.`,
          r`$AC = OA + OC$ : partager 12 m en 5 parts égales.`,
          r`$OA$ représente 2 parts et $OC$ en représente 3 : $OA = \dfrac{2}{5} \times 12 = 4{,}8$ m.`,
        ],
        [
          r`Que peut-on dire des triangles $OAB$ et $OCD$ ? Donner le coefficient de réduction qui fait passer de $OCD$ à $OAB$.`,
          'Comparer les trois côtés des deux triangles.',
          r`Leurs côtés sont proportionnels : les triangles sont semblables. $OAB$ est une réduction de $OCD$, de coefficient $\dfrac{2}{3}$.`,
        ],
      ],
      {
        points: { B: [0, 0], A: [0, 3.2], C: [11.565, 0], D: [11.565, 4.8], O: [4.626, 1.92] },
        sides: [
          ['A', 'B', '3,2 m'],
          ['D', 'C', '4,8 m'],
          ['A', 'C'],
          ['B', 'D'],
          ['B', 'C'],
        ],
        names: { O: [0, -16] },
      },
    ),
    problem(
      'L’étendoir à linge',
      r`Les deux montants d’un étendoir se croisent en $O$. Les points $A$, $O$, $B$ d’une part, et $C$, $O$, $D$ d’autre part, sont alignés dans cet ordre. On donne $OA = 20{,}7$ cm, $OB = 45$ cm, $OC = 43{,}7$ cm et $OD = 95$ cm.`,
      [
        [
          r`Calculer $\dfrac{OA}{OB}$ et $\dfrac{OC}{OD}$.`,
          'Chaque rapport reste sur une seule droite.',
          r`$\dfrac{OA}{OB} = \dfrac{20{,}7}{45} = 0{,}46$ et $\dfrac{OC}{OD} = \dfrac{43{,}7}{95} = 0{,}46$.`,
        ],
        [
          r`**La droite $(AC)$ est-elle parallèle à la droite $(BD)$ ? Présenter la démarche avec un vocabulaire mathématique adapté.**`,
          'Il faut deux conditions : des rapports égaux, et des points alignés dans le même ordre.',
          r`$\dfrac{OA}{OB} = \dfrac{OC}{OD}$, et les points $A$, $O$, $B$ et $C$, $O$, $D$ sont alignés dans le même ordre.`,
          r`D’après la réciproque du théorème de Thalès, $(AC)$ et $(BD)$ sont parallèles.`,
        ],
        [
          r`On mesure $BD = 70$ cm. En déduire la longueur $AC$.`,
          r`Les droites sont parallèles : le rapport $\dfrac{AC}{BD}$ est le même.`,
          r`D’après le théorème de Thalès, $\dfrac{AC}{BD} = 0{,}46$, donc $AC = 0{,}46 \times 70 = 32{,}2$ cm.`,
        ],
        [
          r`L’aire du triangle $OBD$ est égale à $k$ fois celle du triangle $OAC$. Donner l’arrondi de $k$ au dixième.`,
          'Les aires sont multipliées par le carré du coefficient.',
          r`Le coefficient d’agrandissement est $\dfrac{45}{20{,}7} = \dfrac{1}{0{,}46}$, donc $k = \dfrac{1}{0{,}46^2} \approx 4{,}7$.`,
        ],
      ],
    ),
  ],
  'resoudre-des-equations': [
    problem(
      'La salle de sport',
      r`Dans une salle de sport, on paie 11 € par séance. On peut aussi acheter une carte à 45 €, puis payer 6 € par séance. On note $x$ le nombre de séances.`,
      [
        [
          r`Exprimer en fonction de $x$ le prix payé sans la carte, puis avec la carte.`,
          'La carte est payée une seule fois.',
          r`Sans la carte : $11x$. Avec la carte : $6x + 45$.`,
        ],
        [
          'Pour combien de séances les deux formules coûtent-elles le même prix ?',
          'Écrire que les deux prix sont égaux.',
          r`$11x = 6x + 45$ donne $5x = 45$, donc $x = 9$ : pour 9 séances.`,
        ],
        [
          'Vérifier ce résultat en calculant les deux prix.',
          r`Remplacer $x$ par la solution trouvée.`,
          r`$11 \times 9 = 99$ € et $6 \times 9 + 45 = 99$ €.`,
        ],
        [
          '**Rédiger un conseil pour une personne qui veut faire 15 séances. Justifier par des calculs.**',
          'Calculer les deux prix pour 15 séances, puis les comparer.',
          r`Sans la carte, elle paie $11 \times 15 = 165$ €. Avec la carte, elle paie $6 \times 15 + 45 = 135$ €.`,
          r`Elle a intérêt à acheter la carte : elle économise $165 - 135 = 30$ €.`,
        ],
      ],
    ),
    problem(
      'La hauteur d’un ballon',
      r`On lance un ballon vers le haut. Au bout de $t$ secondes, sa hauteur est $h = 5t(4 - t)$, en mètres.`,
      [
        [
          'Calculer la hauteur du ballon au bout de 1 seconde.',
          r`Remplacer $t$ par 1 dans les deux facteurs.`,
          r`$5 \times 1 \times (4 - 1) = 15$ m.`,
        ],
        [
          '**Énoncer la propriété d’un produit nul.**',
          'Que peut-on dire des facteurs quand un produit vaut 0 ?',
          'Un produit est nul si, et seulement si, l’un au moins de ses facteurs est nul.',
        ],
        [
          'En déduire au bout de combien de temps le ballon retombe au sol.',
          r`Le ballon est au sol quand $h = 0$.`,
          r`$5t(4 - t) = 0$ donne $5t = 0$ ou $4 - t = 0$, donc $t = 0$ ou $t = 4$.`,
          r`$t = 0$ est l’instant du lancer : le ballon retombe au bout de 4 s.`,
        ],
        [
          r`Montrer que $h = 20 - 5(t - 2)^2$.`,
          r`Développer les deux expressions, avec $(t - 2)^2 = (t - 2)(t - 2)$.`,
          r`$5t(4 - t) = 20t - 5t^2$.`,
          r`$20 - 5(t^2 - 4t + 4) = 20 - 5t^2 + 20t - 20 = 20t - 5t^2$ : les deux expressions sont égales.`,
        ],
        [
          'En déduire la hauteur maximale du ballon.',
          'Un carré est toujours positif ou nul.',
          r`$5(t - 2)^2$ est positif ou nul, donc $h$ ne dépasse pas 20. Pour $t = 2$, $h = 20$ : la hauteur maximale est 20 m.`,
        ],
      ],
    ),
  ],
  'la-notion-de-fonction': [
    problem(
      'La fête du collège',
      r`La fonction $v$ donne le nombre de visiteurs par heure, $x$ heures après l’ouverture. On a $v(x) = 10x(8 - x)$.`,
      [
        [
          'Calculer l’image de 3 par la fonction $v$.',
          r`Remplacer $x$ par 3.`,
          r`$v(3) = 10 \times 3 \times (8 - 3) = 150$`,
        ],
        [
          'Déterminer, à l’aide du tableau, les antécédents de 120.',
          'Chercher 120 dans toute la seconde ligne.',
          '120 apparaît sous 2 et sous 6 : 2 et 6 sont des antécédents de 120.',
        ],
        [
          '**Écrire une phrase qui explique ce que signifie l’égalité $v(4) = 160$ pour la fête.**',
          r`$x$ est un temps et $v(x)$ est un nombre de visiteurs par heure.`,
          'Quatre heures après l’ouverture, il y a 160 visiteurs par heure.',
        ],
        [
          r`Résoudre l’équation $v(x) = 0$. Que peut-on en déduire ?`,
          'Un produit est nul si l’un de ses facteurs est nul.',
          r`$10x = 0$ ou $8 - x = 0$ : $x = 0$ ou $x = 8$.`,
          'À l’ouverture et 8 heures après, le nombre de visiteurs par heure est nul.',
        ],
      ],
      {
        kind: 'table',
        rows: [
          ['x', '0', '2', '4', '6', '8'],
          ['v(x)', '0', '120', '160', '120', '0'],
        ],
      },
    ),
    problem(
      'Deux programmes et deux fonctions',
      r`**Programme A :** choisir un nombre ; multiplier par 3 ; ajouter 5. **Programme B :** choisir un nombre ; ajouter 1 ; multiplier par 4. Au nombre choisi $x$, la fonction $f$ associe le résultat de A, et la fonction $g$ celui de B.`,
      [
        [
          'Vérifier que si l’on choisit 2, le programme A donne 11.',
          'Faire les étapes dans l’ordre.',
          r`$2 \times 3 = 6$, puis $6 + 5 = 11$.`,
        ],
        [
          r`Exprimer $f(x)$ et $g(x)$ en fonction de $x$.`,
          r`Faire les étapes avec la lettre $x$. Attention à la parenthèse pour B.`,
          r`$f(x) = 3x + 5$ et $g(x) = 4(x + 1) = 4x + 4$.`,
        ],
        [
          r`**Recopier et compléter avec les mots « image » et « antécédent » : « 11 est l’… de 2 par $f$ ; 2 est un … de 11 par $f$. »**`,
          'L’antécédent entre dans le programme, l’image en sort.',
          r`11 est l’image de 2 par $f$ ; 2 est un antécédent de 11 par $f$.`,
        ],
        [
          r`Déterminer l’antécédent de 28 par $g$.`,
          r`Résoudre l’équation $g(x) = 28$.`,
          r`$4x + 4 = 28$ donne $4x = 24$, donc $x = 6$ : l’antécédent de 28 est 6.`,
        ],
        [
          r`Pour quel nombre les deux programmes donnent-ils le même résultat ?`,
          r`Résoudre $f(x) = g(x)$.`,
          r`$3x + 5 = 4x + 4$ donne $x = 1$. Vérification : $f(1) = 8$ et $g(1) = 8$.`,
        ],
      ],
    ),
  ],
  'puissances-et-racines': [
    problem(
      'Le sable d’une plage',
      r`Une plage contient environ $6 \times 10^{12}$ grains de sable. Un seau en contient environ $2 \times 10^7$.`,
      [
        [
          r`**Le nombre $60 \times 10^{11}$ est-il donné en écriture scientifique ? Justifier.**`,
          'Combien de chiffres y a-t-il avant la virgule ?',
          r`Non : le nombre placé devant la puissance de 10 doit avoir un seul chiffre, différent de 0, avant la virgule. $60 \times 10^{11} = 6 \times 10^{12}$.`,
        ],
        [
          'Calculer le nombre de seaux que l’on peut remplir. Donner l’écriture scientifique.',
          'Diviser la grande quantité par la petite.',
          r`$\dfrac{6 \times 10^{12}}{2 \times 10^7} = 3 \times 10^5$`,
        ],
        [
          'Un camion transporte 1 500 seaux. Combien de voyages faut-il pour tout transporter ?',
          r`Écrire $3 \times 10^5$ sous forme d’un entier.`,
          r`$300\,000 \div 1\,500 = 200$ voyages.`,
        ],
        [
          r`Un grain de sable pèse environ $5 \times 10^{-4}$ g. Calculer la masse d’un seau de sable, en kilogrammes.`,
          r`Multiplier, puis convertir : 1 kg est égal à $10^3$ g.`,
          r`$2 \times 10^7 \times 5 \times 10^{-4} = 10 \times 10^3 = 10^4$ g, soit 10 kg.`,
        ],
      ],
    ),
    problem(
      'La longueur d’une échelle',
      'Une échelle est posée contre un mur vertical. Son pied est à 2 m du mur et son sommet est à 5 m du sol horizontal.',
      [
        [
          r`On note $x$ la longueur de l’échelle, en mètres. Montrer que $x^2 = 29$.`,
          'Le mur et le sol forment un angle droit.',
          r`Le triangle est rectangle et l’échelle est l’hypoténuse. D’après le théorème de Pythagore, $x^2 = 2^2 + 5^2 = 29$.`,
        ],
        [
          r`**Énoncer la définition de $\sqrt{29}$**, puis donner la valeur exacte de $x$.`,
          'Une racine carrée est un nombre positif.',
          r`$\sqrt{29}$ est le nombre positif dont le carré est 29. Une longueur est positive, donc $x = \sqrt{29}$.`,
        ],
        [
          r`Sans calculatrice, encadrer $x$ par deux entiers consécutifs.`,
          r`Comparer 29 aux carrés de 5 et de 6.`,
          r`$5^2 = 25$ et $6^2 = 36$, donc $5 < x < 6$.`,
        ],
        [
          'Donner la longueur de l’échelle arrondie au centimètre.',
          r`Un centimètre est un centième de mètre.`,
          r`$\sqrt{29} \approx 5{,}385$ : l’échelle mesure environ 5,39 m.`,
        ],
      ],
    ),
  ],
  trigonometrie: [
    problem(
      'Un poteau et deux câbles',
      r`Un poteau vertical $[BC]$ est planté en $B$ sur un sol horizontal. Un câble $[AC]$ est fixé au sol en $A$, à 4 m du pied du poteau, et $\widehat{BAC} = 62°$. De l’autre côté, un câble $[DC]$ est fixé en $D$, et $\widehat{BDC} = 35°$.`,
      [
        [
          r`Quelle est la nature des triangles $ABC$ et $DBC$ ?`,
          'Le poteau est vertical et le sol est horizontal.',
          r`Le poteau est perpendiculaire au sol : les deux triangles sont rectangles en $B$.`,
        ],
        [
          r`Montrer que la hauteur $BC$ du poteau, arrondie au dixième, est égale à 7,5 m.`,
          r`Pour l’angle de 62°, on connaît le côté adjacent et on cherche le côté opposé.`,
          r`Dans le triangle $ABC$ rectangle en $B$, $\tan(\widehat{BAC}) = \dfrac{BC}{AB}$.`,
          r`$BC = 4 \times \tan(62°) \approx 7{,}5$ m.`,
        ],
        [
          r`Calculer la longueur $CD$, arrondie au dixième.`,
          r`$[BC]$ est le côté opposé à l’angle de 35° et $[CD]$ est l’hypoténuse. Garder la valeur non arrondie de $BC$.`,
          r`Dans le triangle $DBC$ rectangle en $B$, $\sin(\widehat{BDC}) = \dfrac{BC}{CD}$.`,
          r`$CD = \dfrac{4 \times \tan(62°)}{\sin(35°)} \approx 13{,}1$ m.`,
        ],
        [
          r`**Sans calcul, expliquer lequel des points $A$ et $D$ est le plus loin du poteau.**`,
          'Les deux câbles partent de la même hauteur. Lequel est le moins penché ?',
          r`Les deux triangles ont la même hauteur $BC$. Plus l’angle avec le sol est petit, plus le point est loin : 35° est plus petit que 62°, donc c’est $D$.`,
        ],
      ],
    ),
    problem(
      'La règle de sécurité',
      'Une notice demande qu’une échelle fasse avec le sol un angle compris entre 65° et 75°. Une échelle de 3,5 m est appuyée contre un mur vertical. Son pied est à 0,6 m du mur, sur un sol horizontal.',
      [
        [
          'Calculer l’angle que cette échelle fait avec le sol, arrondi au degré.',
          'La distance au mur est le côté adjacent et l’échelle est l’hypoténuse.',
          r`Le triangle est rectangle au pied du mur : $\cos(\alpha) = \dfrac{0{,}6}{3{,}5}$, donc $\alpha \approx 80°$.`,
        ],
        [
          '**L’échelle respecte-t-elle la notice ? Répondre par une phrase complète.**',
          'Comparer cet angle aux deux nombres de la notice.',
          'Non : l’échelle fait un angle d’environ 80° avec le sol, ce qui est plus grand que 75°.',
        ],
        [
          'À quelle distance du mur faut-il placer le pied de l’échelle pour que l’angle soit de 75° ? Arrondir au centimètre.',
          'On connaît l’angle et l’hypoténuse, on cherche le côté adjacent.',
          r`$d = 3{,}5 \times \cos(75°) \approx 0{,}91$ m.`,
        ],
        [
          'Quelle hauteur l’échelle atteint-elle alors sur le mur, arrondie au centimètre ?',
          'La hauteur est le côté opposé à l’angle.',
          r`$h = 3{,}5 \times \sin(75°) \approx 3{,}38$ m.`,
        ],
      ],
    ),
  ],
  'fonctions-lineaires-et-affines': [
    problem(
      'La bougie',
      r`Une bougie mesure 24 cm. Elle raccourcit de 3 cm par heure. On note $f(x)$ sa hauteur, en centimètres, au bout de $x$ heures.`,
      [
        [r`Exprimer $f(x)$ en fonction de $x$.`, 'Partir de 24 et enlever 3 par heure.', r`$f(x) = -3x + 24$`],
        [
          r`**Quelle est la nature de la fonction $f$ ? Donner la définition utilisée.**`,
          r`Comparer avec la forme $ax + b$.`,
          r`$f$ est une fonction affine : elle est de la forme $x \mapsto ax + b$, avec $a = -3$ et $b = 24$.`,
        ],
        [r`Calculer $f(5)$.`, r`Remplacer $x$ par 5.`, r`$f(5) = -15 + 24 = 9$ : la bougie mesure encore 9 cm.`],
        [
          'Au bout de combien d’heures la bougie est-elle entièrement consumée ?',
          r`Sa hauteur est alors égale à 0.`,
          r`$-3x + 24 = 0$ donne $3x = 24$, donc $x = 8$ heures.`,
        ],
        [
          'Une deuxième bougie mesure 16 cm et raccourcit de 1 cm par heure. Quand les deux bougies ont-elles la même hauteur ?',
          'Écrire la hauteur de la deuxième bougie, puis une équation.',
          r`$-3x + 24 = -x + 16$ donne $8 = 2x$, donc $x = 4$ heures. Elles mesurent alors toutes les deux 12 cm.`,
        ],
      ],
    ),
    problem(
      'Les repas de la cantine',
      'Une cantine a servi 5 000 repas en septembre. Ce nombre diminue de 10 % en octobre. En novembre, il augmente de 30 % par rapport à octobre.',
      [
        [
          'Combien de repas la cantine a-t-elle servis en octobre ?',
          r`Diminuer de 10 %, c’est multiplier par $1 - 0{,}1$.`,
          r`$5\,000 \times 0{,}9 = 4\,500$ repas.`,
        ],
        [
          'Combien de repas la cantine a-t-elle servis en novembre ?',
          'L’augmentation se calcule à partir du mois d’octobre.',
          r`$4\,500 \times 1{,}3 = 5\,850$ repas.`,
        ],
        [
          'Calculer le pourcentage d’évolution entre septembre et novembre.',
          'Diviser le nombre de novembre par celui de septembre.',
          r`$\dfrac{5\,850}{5\,000} = 1{,}17$ : le nombre de repas a augmenté de 17 %.`,
        ],
        [
          '**Un élève affirme : « Le nombre de repas a augmenté de 20 %, car 30 − 10 = 20. » Expliquer son erreur.**',
          'Les deux pourcentages portent-ils sur le même nombre ?',
          r`Les deux pourcentages ne portent pas sur le même nombre : on ne peut pas les soustraire. On multiplie les coefficients : $0{,}9 \times 1{,}3 = 1{,}17$.`,
        ],
      ],
    ),
  ],
  'statistiques-et-probabilites': [
    problem(
      'Les trajets à vélo',
      [
        'Voici les durées, en minutes, de cinq trajets à vélo.',
        '**Jade :** 12 ; 15 ; 13 ; 14 ; 16. **Noé :** 8 ; 20 ; 10 ; 18 ; 14.',
      ].join(' '),
      [
        [
          'Comparer la durée moyenne des trajets de Jade et celle des trajets de Noé.',
          'Calculer les deux sommes, puis diviser par le nombre de trajets.',
          r`Jade : $70 \div 5 = 14$ min. Noé : $70 \div 5 = 14$ min. Les durées moyennes sont égales.`,
        ],
        [
          'Déterminer la médiane des trajets de Noé.',
          'Ranger d’abord les cinq durées dans l’ordre croissant.',
          'Dans l’ordre : 8 ; 10 ; 14 ; 18 ; 20. La médiane est 14 min.',
        ],
        [
          '**Qui a les durées les plus régulières ? Présenter la démarche avec un vocabulaire mathématique adapté.**',
          'Quel indicateur mesure la dispersion d’une série ?',
          r`On compare les étendues. Jade : $16 - 12 = 4$ min. Noé : $20 - 8 = 12$ min.`,
          'L’étendue de Jade est la plus petite : ses durées sont les plus régulières.',
        ],
        [
          'Jade fait un sixième trajet. Sa durée moyenne devient 15 min. Combien de temps ce trajet a-t-il duré ?',
          'Calculer la somme des six durées.',
          r`La somme des six durées est $6 \times 15 = 90$, et $90 - 70 = 20$ : il a duré 20 min.`,
        ],
      ],
    ),
    problem(
      'Retrouver un effectif',
      r`Un sac contient 24 boules indiscernables au toucher. On en tire une au hasard. La probabilité qu’elle soit rouge est $\dfrac{3}{8}$.`,
      [
        [
          'Montrer que le sac contient 9 boules rouges.',
          'La probabilité est le nombre d’issues favorables divisé par le nombre total d’issues.',
          r`$\dfrac{3}{8} = \dfrac{9}{24}$ : il y a 9 boules rouges.`,
        ],
        [
          '**Énoncer l’événement contraire de « La boule est rouge », puis calculer sa probabilité.**',
          'La somme des probabilités de deux événements contraires est égale à 1.',
          r`C’est l’événement « La boule n’est pas rouge ». Sa probabilité est $1 - \dfrac{3}{8} = \dfrac{5}{8}$.`,
        ],
        [
          'On ajoute des boules rouges dans le sac. La probabilité de tirer une rouge devient $\\dfrac{1}{2}$. Combien de boules a-t-on ajoutées ?',
          'Il faut autant de boules rouges que d’autres boules.',
          r`$24 - 9 = 15$ boules ne sont pas rouges : il faut 15 boules rouges, donc on en a ajouté $15 - 9 = 6$.`,
        ],
        [
          'Avec le sac de départ, on fait 400 tirages avec remise. Combien de fois peut-on s’attendre à obtenir une rouge, environ ?',
          'Pour un grand nombre de tirages, la fréquence est proche de la probabilité.',
          r`$\dfrac{3}{8} \times 400 = 150$ : environ 150 fois.`,
        ],
      ],
    ),
  ],
  'programmer-avec-des-blocs': [
    problem(
      'L’escalier',
      'Ce script trace un escalier.',
      [
        [
          'Combien de marches ce script trace-t-il ?',
          'Regarder le nombre de répétitions.',
          'La boucle est répétée 4 fois : il trace 4 marches.',
        ],
        [
          'Calculer la longueur totale de la ligne tracée, en pas.',
          'Dans une marche, le lutin avance deux fois.',
          r`$4 \times (30 + 30) = 240$ pas.`,
        ],
        [
          'De combien de pas le lutin est-il monté à la fin ?',
          'Une seule des deux avancées fait monter.',
          r`$4 \times 30 = 120$ pas.`,
        ],
        [
          '**Expliquer comment modifier le script pour monter de 270 pas avec les mêmes marches.**',
          'Chaque répétition fait monter de 30 pas.',
          r`$270 \div 30 = 9$ : il faut remplacer « répéter 4 fois » par « répéter 9 fois ».`,
        ],
      ],
      {
        kind: 'script',
        blocks: [
          ['event', 'quand le drapeau est cliqué'],
          ['pen', 'stylo en position d’écriture'],
          [
            'loop',
            'répéter ',
            '(4)',
            ' fois',
            [
              ['move', 'avancer de ', '(30)', ' pas'],
              ['move', 'tourner à gauche de ', '(90)', ' degrés'],
              ['move', 'avancer de ', '(30)', ' pas'],
              ['move', 'tourner à droite de ', '(90)', ' degrés'],
            ],
          ],
        ],
      },
    ),
    problem(
      'La boucle qui ne s’arrête pas',
      r`Une machine remplit des bouteilles de 3 litres. Ce script compte les litres, mais il ne s’arrête jamais.`,
      [
        [
          r`Donner les quatre premières valeurs que prend la variable $n$ dans la boucle.`,
          r`$n$ part de 0 et augmente de 3 à chaque passage.`,
          '3 ; 6 ; 9 ; 12.',
        ],
        [
          '**Expliquer pourquoi la boucle ne s’arrête jamais.**',
          r`Quelles valeurs $n$ peut-elle prendre ? Et 20 ?`,
          r`$n$ prend seulement des valeurs multiples de 3. 20 n’est pas un multiple de 3 : $n$ passe de 18 à 21 et n’est jamais égal à 20.`,
        ],
        [
          r`On remplace la condition par « $n > 20$ ». Combien de passages la boucle fait-elle ?`,
          'La boucle s’arrête à la première valeur plus grande que 20.',
          r`La première valeur plus grande que 20 est $21 = 7 \times 3$ : la boucle fait 7 passages.`,
        ],
        [
          r`Avec la condition « $n > 100$ », quelle est la valeur de $n$ à la fin ?`,
          'Chercher le premier multiple de 3 plus grand que 100.',
          r`$33 \times 3 = 99$ et $34 \times 3 = 102$ : à la fin, $n$ vaut 102.`,
        ],
      ],
      {
        kind: 'script',
        blocks: [
          ['event', 'quand le drapeau est cliqué'],
          ['data', 'mettre ', '[n]', ' à ', '(0)'],
          ['loop', 'répéter jusqu’à ce que ', '[n = 20]', '', [['data', 'ajouter ', '(3)', ' à ', '[n]']]],
          ['say', 'dire ', '[n]'],
        ],
      },
    ),
  ],
  'rotations-et-homotheties': [
    problem(
      'Le dessin agrandi',
      r`Pour une fresque, on agrandit un dessin par une homothétie de centre $O$ et de rapport positif. Sur le dessin, une fenêtre mesure 4 cm. Sur l’agrandissement, elle mesure 14 cm.`,
      [
        [
          'Calculer le rapport de cette homothétie.',
          'Diviser la longueur de l’image par la longueur de départ.',
          r`$14 \div 4 = 3{,}5$`,
        ],
        [
          'Sur l’agrandissement, la porte mesure 21 cm. Quelle est sa longueur sur le dessin ?',
          'Pour revenir au dessin, diviser par le rapport.',
          r`$21 \div 3{,}5 = 6$ cm.`,
        ],
        [
          r`Un point $M$ du dessin est à 9 cm de $O$. **Décrire précisément la position de son image $M'$.**`,
          'Donner une droite et une distance.',
          r`Le point $M'$ est sur la demi-droite $[OM)$, et $OM' = 3{,}5 \times 9 = 31{,}5$ cm.`,
        ],
        [
          'Il faut 2 mL de peinture pour colorier le dessin. Combien en faut-il pour l’agrandissement ?',
          'La quantité de peinture dépend de l’aire.',
          r`Les aires sont multipliées par $3{,}5^2 = 12{,}25$ : $2 \times 12{,}25 = 24{,}5$ mL.`,
        ],
      ],
    ),
    problem(
      'Le pentagone qui tourne',
      r`$ABCDE$ est un pentagone régulier de centre $O$. On tourne autour de $O$ dans le sens de $A$ vers $B$.`,
      [
        [
          r`Montrer que l’angle $\widehat{AOB}$ mesure 72°.`,
          'Les 5 angles au centre sont égaux.',
          r`Les 5 angles au centre sont égaux et forment un tour complet : $360 \div 5 = 72°$.`,
        ],
        [
          r`Quelle est l’image du triangle $OAB$ par la rotation de centre $O$ et d’angle 144° ?`,
          r`$144 = 2 \times 72$ : de combien de sommets avance-t-on ?`,
          r`On avance de deux sommets : $A$ va en $C$ et $B$ va en $D$. L’image est le triangle $OCD$.`,
        ],
        [
          r`Calculer la mesure de l’angle $\widehat{OAB}$.`,
          r`Quelle est la nature du triangle $OAB$ ?`,
          r`$OA = OB$ : le triangle $OAB$ est isocèle en $O$, donc $\widehat{OAB} = (180 - 72) \div 2 = 54°$.`,
        ],
        [
          r`**Une rotation de centre $O$ et d’angle 90° transforme-t-elle le pentagone en lui-même ? Justifier.**`,
          'Chaque sommet doit arriver sur un autre sommet.',
          r`Non : 90 n’est pas un multiple de 72. Après cette rotation, les sommets n’arrivent pas sur les sommets du pentagone.`,
        ],
      ],
      'pentagon',
    ),
  ],
  'grandeurs-et-volumes': [
    problem(
      'Le cornet de glace',
      r`Un cornet a la forme d’un cône de rayon 3 cm et de hauteur 14 cm. Il est rempli de glace à ras bord et surmonté d’une demi-boule de glace de même rayon. On rappelle les volumes d’un cône, $\dfrac{1}{3}\pi R^2 h$, et d’une boule, $\dfrac{4}{3}\pi R^3$.`,
      [
        [
          'Montrer que le volume de glace dans le cornet est égal à $42\\pi$ cm³.',
          r`Remplacer $R$ par 3 et $h$ par 14.`,
          r`$\dfrac{1}{3} \times \pi \times 3^2 \times 14 = 42\pi$ cm³.`,
        ],
        [
          'Calculer la valeur exacte du volume de la demi-boule.',
          'C’est la moitié du volume d’une boule de rayon 3 cm.',
          r`$\dfrac{1}{2} \times \dfrac{4}{3} \times \pi \times 3^3 = 18\pi$ cm³.`,
        ],
        [
          'En déduire le volume total de glace, arrondi au cm³.',
          r`Garder $\pi$ jusqu’à la somme, et arrondir une seule fois.`,
          r`$42\pi + 18\pi = 60\pi \approx 188$ cm³.`,
        ],
        [
          '**Avec un bac de 2 litres de glace, peut-on faire 10 cornets ? Présenter la démarche avec des phrases claires et précises.**',
          r`1 litre est égal à 1 000 cm³.`,
          r`Pour 10 cornets, il faut $10 \times 60\pi \approx 1\,885$ cm³ de glace.`,
          r`Le bac contient 2 000 cm³. C’est plus que 1 885 cm³ : on peut faire 10 cornets.`,
        ],
      ],
    ),
    problem('La fuite d’eau', 'Un robinet fuit. Il perd 2 cm³ d’eau par seconde.', [
      [
        'Calculer le volume d’eau perdu en une heure, en litres.',
        'Une heure dure 3 600 secondes et 1 litre est égal à 1 000 cm³.',
        r`$2 \times 3\,600 = 7\,200$ cm³, soit 7,2 L.`,
      ],
      [
        'Calculer le volume d’eau perdu en une journée, en litres.',
        'Le débit est constant.',
        r`$7{,}2 \times 24 = 172{,}8$ L.`,
      ],
      [
        '**Le volume perdu est-il proportionnel à la durée ? Justifier.**',
        'Que se passe-t-il si la durée est multipliée par 2 ?',
        'Oui : le débit est constant, donc on obtient le volume en multipliant la durée par un même nombre.',
      ],
      [
        'L’eau tombe dans un seau cylindrique de rayon 10 cm et de hauteur 30 cm. Au bout de combien de temps le seau est-il plein ? Arrondir à la minute.',
        'Calculer le volume du seau en cm³, puis diviser par le débit.',
        r`Le volume du seau est $\pi \times 10^2 \times 30 = 3\,000\pi \approx 9\,425$ cm³.`,
        r`$9\,425 \div 2 \approx 4\,712$ s, et $4\,712 \div 60 \approx 79$ min.`,
      ],
    ]),
  ],
  'representer-l-espace': [
    problem(
      'Deux bouées sur l’équateur',
      r`On assimile la Terre à une sphère. L’équateur mesure 40 000 km. Deux bouées sont sur l’équateur : $A$ a pour longitude 17° Est et $B$ a pour longitude 28° Ouest.`,
      [
        [
          r`**Donner les coordonnées géographiques du point $A$, et dire ce que signifie chaque nombre.**`,
          'Un point de l’équateur a une latitude particulière.',
          r`$A$ a pour latitude 0°, car il est sur l’équateur, et pour longitude 17° Est : c’est l’angle mesuré depuis le méridien de Greenwich, vers l’est.`,
        ],
        [
          'Calculer l’écart de longitude entre les deux bouées.',
          'Elles sont de part et d’autre du méridien de Greenwich.',
          r`$17 + 28 = 45°$.`,
        ],
        [
          'Calculer la distance entre les deux bouées, le long de l’équateur.',
          'La longueur de l’arc est proportionnelle à l’angle : 360° pour tout l’équateur.',
          r`$\dfrac{45}{360} \times 40\,000 = 5\,000$ km.`,
        ],
        [
          'Un bateau part de $A$ et avance de 2 000 km vers l’ouest, le long de l’équateur. Quelle est sa longitude à l’arrivée ?',
          'Convertir d’abord la distance en angle.',
          r`$\dfrac{2\,000}{40\,000} \times 360 = 18°$. Il passe de 17° Est à 1° Ouest.`,
        ],
      ],
    ),
    problem(
      'Le petit phare',
      'Un petit phare est formé d’un cylindre de rayon 2 m et de hauteur 9 m, surmonté d’un cône de même base et de hauteur 4 m.',
      [
        [
          'Décrire la vue de face de ce phare. Donner les dimensions de chaque partie.',
          'De face, un cylindre se voit comme un rectangle et un cône comme un triangle.',
          'C’est un rectangle de 4 m sur 9 m, surmonté d’un triangle isocèle de base 4 m et de hauteur 4 m.',
        ],
        [
          '**On coupe le cylindre par un plan parallèle à sa base. Donner la nature et les dimensions de la section.**',
          'La section a la même forme que la base.',
          'C’est un disque de rayon 2 m.',
        ],
        [
          'Calculer le volume du phare, arrondi au m³.',
          r`Le volume d’un cône est $\dfrac{1}{3}\pi R^2 h$.`,
          r`Cylindre : $\pi \times 2^2 \times 9 = 36\pi$ m³. Cône : $\dfrac{1}{3} \times \pi \times 2^2 \times 4 = \dfrac{16\pi}{3}$ m³.`,
          r`Au total, $36\pi + \dfrac{16\pi}{3} \approx 130$ m³.`,
        ],
        [
          'Le patron du cylindre contient un rectangle. Donner ses dimensions, arrondies au dixième.',
          'Un des côtés fait le tour de la base.',
          r`Un côté mesure 9 m et l’autre $2 \times \pi \times 2 = 4\pi \approx 12{,}6$ m.`,
        ],
      ],
    ),
  ],
};
