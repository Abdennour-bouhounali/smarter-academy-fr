# File de génération des leçons du collège

> **Généré** par `scripts/learning-net-queue.mjs` depuis le réseau des compétences — ne pas éditer à la main.
> **Phase A d’abord** : ce dont l’élève de la classe d’ancrage (Troisième) a besoin MAINTENANT — ses unités dans
> l’ordre du catalogue ; pour chaque leçon, ses prérequis DIRECTS des classes antérieures, pris dans la classe la plus récente.
> Ensuite : les chaînes complètes des leçons, de la classe d’ancrage à la première ; les leçons isolées en dernier ; chaque
> synthèse juste après la dernière leçon de son unité. Contrat : `docs/architecture/LEARNING_NET.md` §4.

**283** leçons à générer (54 synthèses).

## Phase A — ce dont la classe d’ancrage a besoin maintenant, unité par unité (53)

### Unité 1 — Multiples et diviseurs (3)

| # | leçon | classe | unité | déclenchée par |
|---:|---|---|---|---|
| 1 | `casser-un-entier-en-facteurs-premiers` — Casser un entier en facteurs premiers | Quatrième | `nombres-premiers-et-divisibilite` | `decomposer-en-facteurs-premiers` |
| 2 | `partager-en-paquets-identiques` — Partager en paquets identiques | Quatrième | `nombres-premiers-et-divisibilite` | `trouver-le-pgcd` |
| 3 | `simplifier-avec-les-nombres-premiers` — Fractions égales et simplification | Quatrième | `nombres-premiers-et-divisibilite` | `fraction-irreductible` |

### Unité 2 — Développer et factoriser (2)

| # | leçon | classe | unité | déclenchée par |
|---:|---|---|---|---|
| 4 | `structure-d-une-expression` — Somme ou produit ? La structure d’une expression | Quatrième | `calcul-litteral-et-equations` | `oppose-d-une-expression` |
| 5 | `programmes-de-calcul-equivalents` — Prouver que deux programmes de calcul sont équivalents | Quatrième | `calcul-litteral-et-equations` | `prouver-avec-le-calcul-litteral` |

### Unité 3 — Thalès et triangles semblables (6)

| # | leçon | classe | unité | déclenchée par |
|---:|---|---|---|---|
| 6 | `angles-alternes-internes-et-correspondants` — Deux parallèles et une sécante | Cinquième | `demi-tour-et-angles` | `triangles-semblables` |
| 7 | `cas-d-egalite-des-triangles` — Reconnaître des triangles égaux | Quatrième | `triangles-egaux-et-constructions` | `triangles-semblables` |
| 8 | `quatrieme-proportionnelle` — Calculer une quatrième proportionnelle | Quatrième | `proportionnalite-et-grandeurs-composees` | `triangles-semblables` |
| 9 | `agrandir-reduire-une-figure` — Agrandir ou réduire une figure | Quatrième | `agrandissements-thales-et-cosinus` | `triangles-semblables` |
| 10 | `du-pliage-au-demi-tour` — Du pliage au demi-tour | Cinquième | `demi-tour-et-angles` | `thales-configuration-papillon` |
| 11 | `thales-triangles-emboites` — Le théorème de Thalès dans des triangles emboîtés | Quatrième | `agrandissements-thales-et-cosinus` | `thales-configuration-papillon` |

### Unité 4 — Résoudre des équations (4)

| # | leçon | classe | unité | déclenchée par |
|---:|---|---|---|---|
| 12 | `comparer-et-additionner-des-fractions` — Comparer et additionner des fractions : le même dénominateur | Quatrième | `relatifs-et-fractions` | `calculer-avec-des-fractions` |
| 13 | `resoudre-une-equation` — Résoudre une équation du premier degré | Quatrième | `calcul-litteral-et-equations` | `mettre-un-probleme-en-equation` |
| 14 | `choisir-une-inconnue` — Choisir une inconnue et écrire l’équation | Quatrième | `calcul-litteral-et-equations` | `mettre-un-probleme-en-equation` |
| 15 | `pythagore-calculer-une-longueur` — Le théorème de Pythagore : calculer une longueur | Quatrième | `racine-carree-et-pythagore` | `equation-x-carre-egal-a` |

### Unité 5 — La notion de fonction (6)

| # | leçon | classe | unité | déclenchée par |
|---:|---|---|---|---|
| 16 | `valeur-d-une-expression-avec-puissances` — Remplacer la lettre : la valeur d’une expression | Cinquième | `puissances-et-calcul-litteral` | `notion-de-fonction` |
| 17 | `formule-d-une-dependance` — Exprimer une grandeur par une formule | Quatrième | `une-grandeur-en-fonction-d-une-autre` | `notion-de-fonction` |
| 18 | `se-reperer-dans-un-pave` — Se repérer dans un pavé droit | Quatrième | `pyramides-cones-et-reperage` | `lire-une-fonction` |
| 19 | `representer-une-dependance` — Tracer le graphique d’une dépendance | Quatrième | `une-grandeur-en-fonction-d-une-autre` | `lire-une-fonction` |
| 20 | `lire-un-graphique` — Lire un graphique dans les deux sens | Quatrième | `une-grandeur-en-fonction-d-une-autre` | `lire-une-fonction` |
| 21 | `bilan-une-grandeur-en-fonction-d-une-autre` — Bilan — Une grandeur en fonction d’une autre _(synthèse)_ | Quatrième | `une-grandeur-en-fonction-d-une-autre` | unité une-grandeur-en-fonction-d-une-autre complète |

### Unité 6 — Puissances et racine carrée (3)

| # | leçon | classe | unité | déclenchée par |
|---:|---|---|---|---|
| 22 | `puissances-d-un-nombre` — Écrire un produit répété avec une puissance | Quatrième | `puissances-et-ordres-de-grandeur` | `puissances-d-exposant-negatif` |
| 23 | `puissances-de-dix` — Puissances de 10 et préfixes | Quatrième | `puissances-et-ordres-de-grandeur` | `puissances-d-exposant-negatif` |
| 24 | `notation-scientifique` — Écrire et comparer en notation scientifique | Quatrième | `puissances-et-ordres-de-grandeur` | `notation-scientifique-en-probleme` |

### Unité 7 — Trigonométrie (1)

| # | leçon | classe | unité | déclenchée par |
|---:|---|---|---|---|
| 25 | `cosinus-d-un-angle` — Le cosinus d’un angle aigu | Quatrième | `agrandissements-thales-et-cosinus` | `cosinus-sinus-tangente` |

### Unité 8 — Fonctions linéaires et affines (3)

| # | leçon | classe | unité | déclenchée par |
|---:|---|---|---|---|
| 26 | `proportionnalite-sur-un-graphique` — Reconnaître la proportionnalité sur un graphique | Quatrième | `proportionnalite-et-grandeurs-composees` | `fonction-lineaire` |
| 27 | `formule-de-proportionnalite` — Utiliser une formule de proportionnalité | Quatrième | `proportionnalite-et-grandeurs-composees` | `fonction-lineaire` |
| 28 | `proportions-et-pourcentages` — Proportions et pourcentages | Cinquième | `proportionnalite-et-pourcentages` | `pourcentage-d-evolution` |

### Unité 9 — Statistiques et probabilités (10)

| # | leçon | classe | unité | déclenchée par |
|---:|---|---|---|---|
| 29 | `effectifs-et-frequences` — Enquêter et compter : effectifs et fréquences | Cinquième | `donnees-et-hasard` | `etendue-d-une-serie` |
| 30 | `moyenne-d-une-serie` — La moyenne d’une série | Cinquième | `donnees-et-hasard` | `etendue-d-une-serie` |
| 31 | `lire-un-graphique-cartesien` — Lire et interpréter un graphique | Cinquième | `grandeurs-en-fonction` | `etendue-d-une-serie` |
| 32 | `diagramme-circulaire` — Lire et construire un diagramme circulaire | Quatrième | `diagrammes-mediane-et-probabilites` | `etendue-d-une-serie` |
| 33 | `mediane-d-une-serie` — La médiane d’une série | Quatrième | `diagrammes-mediane-et-probabilites` | `etendue-d-une-serie` |
| 34 | `lire-et-representer-des-donnees` — Lire, critiquer et construire un diagramme | Cinquième | `donnees-et-hasard` | `histogramme` |
| 35 | `vocabulaire-des-probabilites` — Expérience aléatoire, issues, événements | Quatrième | `diagrammes-mediane-et-probabilites` | `probabilite-une-epreuve` |
| 36 | `calculer-une-probabilite` — Calculer une probabilité | Quatrième | `diagrammes-mediane-et-probabilites` | `probabilite-une-epreuve` |
| 37 | `evenement-contraire` — L’événement contraire | Quatrième | `diagrammes-mediane-et-probabilites` | `probabilite-deux-epreuves` |
| 38 | `bilan-diagrammes-mediane-et-probabilites` — Bilan — Diagrammes, médiane et probabilités _(synthèse)_ | Quatrième | `diagrammes-mediane-et-probabilites` | unité diagrammes-mediane-et-probabilites complète |

### Unité 10 — Programmer : blocs, boucles et scripts (2)

| # | leçon | classe | unité | déclenchée par |
|---:|---|---|---|---|
| 39 | `blocs-personnalises-et-boucles` — Blocs personnalisés et boucle « répéter jusqu’à » | Quatrième | `programmer-des-lutins` | `programmer-des-blocs-personnalises` |
| 40 | `variables-dans-un-script` — Une variable dans un programme | Quatrième | `programmer-des-lutins` | `boucles-et-conditions` |

### Unité 11 — Rotations et homothéties (5)

| # | leçon | classe | unité | déclenchée par |
|---:|---|---|---|---|
| 41 | `mesurer-et-construire-un-angle` — Mesurer et construire un angle au rapporteur | Sixième | `les-angles-et-la-bissectrice` | `rotation` |
| 42 | `translater-une-figure` — Faire glisser une figure : la translation | Quatrième | `translations-et-frises` | `rotation` |
| 43 | `ce-que-conserve-une-translation` — Ce qu’une translation conserve | Quatrième | `translations-et-frises` | `rotation` |
| 44 | `effet-d-un-agrandissement` — Aires et volumes d’un agrandissement | Quatrième | `agrandissements-thales-et-cosinus` | `homothetie` |
| 45 | `frises-et-pavages` — Translations dans les frises et les pavages | Quatrième | `translations-et-frises` | `frises-pavages-rosaces` |

### Unité 12 — Vitesses, débits et volumes (6)

| # | leçon | classe | unité | déclenchée par |
|---:|---|---|---|---|
| 46 | `volume-du-pave-et-du-prisme` — Volume du cube, du pavé et du prisme droit | Cinquième | `solides-et-volumes` | `volume-boule-et-assemblages` |
| 47 | `disque-et-cylindre` — Aire du disque et volume du cylindre | Cinquième | `solides-et-volumes` | `volume-boule-et-assemblages` |
| 48 | `volume-pyramide-et-cone` — Volume d’une pyramide et d’un cône | Quatrième | `pyramides-cones-et-reperage` | `volume-boule-et-assemblages` |
| 49 | `vitesses-et-debits` — Vitesse, débit, énergie : des grandeurs composées | Quatrième | `proportionnalite-et-grandeurs-composees` | `grandeurs-composees` |
| 50 | `changer-d-unite-de-vitesse-ou-de-debit` — Changer d’unité : km/h, m/s, L/min | Quatrième | `proportionnalite-et-grandeurs-composees` | `conversions-grandeurs-composees` |
| 51 | `bilan-proportionnalite-et-grandeurs-composees` — Bilan — Proportionnalité et grandeurs composées _(synthèse)_ | Quatrième | `proportionnalite-et-grandeurs-composees` | unité proportionnalite-et-grandeurs-composees complète |

### Unité 13 — Représenter l’espace (2)

| # | leçon | classe | unité | déclenchée par |
|---:|---|---|---|---|
| 52 | `patrons-de-pyramides-et-de-cones` — Pyramides et cônes : perspective et patron | Quatrième | `pyramides-cones-et-reperage` | `representations-des-solides` |
| 53 | `bilan-pyramides-cones-et-reperage` — Bilan — Pyramides, cônes et repérage dans l’espace _(synthèse)_ | Quatrième | `pyramides-cones-et-reperage` | unité pyramides-cones-et-reperage complète |

## Phase B — depuis les leçons de Troisième (154)

| # | leçon | classe | unité | déclenchée par |
|---:|---|---|---|---|
| 54 | `poser-une-division-euclidienne` — La division euclidienne | Sixième | `division-euclidienne-et-division-decimale` | `decomposer-en-facteurs-premiers` |
| 55 | `multiples-diviseurs-division-euclidienne` — Multiple, diviseur, divisible : trois façons de dire la même chose | Cinquième | `operations-et-divisibilite` | `decomposer-en-facteurs-premiers` |
| 56 | `criteres-par-3-et-9-et-diviseurs` — Les critères par 3 et par 9, et la liste des diviseurs | Cinquième | `operations-et-divisibilite` | `decomposer-en-facteurs-premiers` |
| 57 | `liste-des-nombres-premiers` — Les nombres premiers jusqu’à 100 | Quatrième | `nombres-premiers-et-divisibilite` | `decomposer-en-facteurs-premiers` |
| 58 | `bilan-nombres-premiers-et-divisibilite` — Bilan — Nombres premiers et divisibilité _(synthèse)_ | Quatrième | `nombres-premiers-et-divisibilite` | unité nombres-premiers-et-divisibilite complète |
| 59 | `fractions-decimales-et-ecriture-a-virgule` — Dixièmes, centièmes, millièmes : la virgule | Sixième | `nombres-entiers-et-decimaux` | `oppose-d-une-expression` |
| 60 | `multiplier-par-10-ou-par-0-1` — Multiplier par 10, 100, 1 000 et par 0,1, 0,01, 0,001 | Sixième | `additionner-et-multiplier-des-decimaux` | `oppose-d-une-expression` |
| 61 | `lire-et-ecrire-les-grands-nombres` — Les grands nombres, jusqu’aux milliards | Sixième | `nombres-entiers-et-decimaux` | `oppose-d-une-expression` |
| 62 | `placer-et-comparer-des-decimaux` — Placer et comparer des nombres décimaux | Sixième | `nombres-entiers-et-decimaux` | `oppose-d-une-expression` |
| 63 | `encadrer-et-arrondir-un-decimal` — Encadrer et arrondir un nombre décimal | Sixième | `nombres-entiers-et-decimaux` | `oppose-d-une-expression` |
| 64 | `bilan-nombres-entiers-et-decimaux` — Bilan — Nombres entiers et nombres décimaux _(synthèse)_ | Sixième | `nombres-entiers-et-decimaux` | unité nombres-entiers-et-decimaux complète |
| 65 | `multiplier-deux-decimaux` — Multiplier deux nombres décimaux | Sixième | `additionner-et-multiplier-des-decimaux` | `oppose-d-une-expression` |
| 66 | `comparer-et-mesurer-des-aires` — Comparer et mesurer des aires | Sixième | `perimetres-et-aires` | `oppose-d-une-expression` |
| 67 | `aire-du-rectangle-et-du-carre` — L’aire du rectangle et du carré | Sixième | `perimetres-et-aires` | `oppose-d-une-expression` |
| 68 | `priorites-operatoires` — Qui calcule en premier ? Les priorités opératoires | Cinquième | `operations-et-divisibilite` | `oppose-d-une-expression` |
| 69 | `distributivite-pour-calculer-vite` — La distributivité pour calculer vite | Cinquième | `operations-et-divisibilite` | `oppose-d-une-expression` |
| 70 | `carre-et-cube-d-un-nombre` — Carré et cube d’un nombre | Cinquième | `puissances-et-calcul-litteral` | `oppose-d-une-expression` |
| 71 | `developper-et-factoriser-avec-k` — Développer et factoriser avec k(a + b) | Cinquième | `puissances-et-calcul-litteral` | `oppose-d-une-expression` |
| 72 | `reduire-une-expression-litterale` — Réduire une expression littérale | Cinquième | `puissances-et-calcul-litteral` | `oppose-d-une-expression` |
| 73 | `oppose-d-une-expression` — L’opposé d’une expression et les parenthèses | Troisième | `developper-et-factoriser` | `oppose-d-une-expression` |
| 74 | `double-distributivite` — Développer un produit de deux sommes | Troisième | `developper-et-factoriser` | `double-distributivite` |
| 75 | `difference-de-deux-carres` — Factoriser une différence de deux carrés | Troisième | `developper-et-factoriser` | `difference-de-deux-carres` |
| 76 | `additionner-et-soustraire-des-decimaux` — Additionner et soustraire des décimaux | Sixième | `additionner-et-multiplier-des-decimaux` | `prouver-avec-le-calcul-litteral` |
| 77 | `problemes-de-multiplication-et-priorites` — Problèmes de multiplication et calculs enchaînés | Sixième | `additionner-et-multiplier-des-decimaux` | `prouver-avec-le-calcul-litteral` |
| 78 | `bilan-additionner-et-multiplier-des-decimaux` — Bilan — Additionner et multiplier des décimaux _(synthèse)_ | Sixième | `additionner-et-multiplier-des-decimaux` | unité additionner-et-multiplier-des-decimaux complète |
| 79 | `motifs-qui-grandissent` — Des motifs qui grandissent | Sixième | `schemas-en-barres-et-motifs` | `prouver-avec-le-calcul-litteral` |
| 80 | `additionner-des-fractions` — Additionner et soustraire des fractions | Cinquième | `fractions-ecrire-comparer-additionner` | `prouver-avec-le-calcul-litteral` |
| 81 | `motifs-et-formules` — Des motifs qui grandissent : écrire une formule | Cinquième | `puissances-et-calcul-litteral` | `prouver-avec-le-calcul-litteral` |
| 82 | `conjecturer-puis-demontrer` — Conjecturer, puis démontrer avec des lettres | Cinquième | `puissances-et-calcul-litteral` | `prouver-avec-le-calcul-litteral` |
| 83 | `bilan-puissances-et-calcul-litteral` — Bilan — Puissances et calcul littéral _(synthèse)_ | Cinquième | `puissances-et-calcul-litteral` | unité puissances-et-calcul-litteral complète |
| 84 | `prouver-avec-le-calcul-litteral` — Prouver avec des lettres : programmes de calcul | Troisième | `developper-et-factoriser` | `prouver-avec-le-calcul-litteral` |
| 85 | `vers-le-brevet-developper-et-factoriser` — Vers le brevet — Développer et factoriser _(synthèse)_ | Troisième | `developper-et-factoriser` | unité developper-et-factoriser complète |
| 86 | `poser-une-division-decimale` — Diviser un décimal par un entier | Sixième | `division-euclidienne-et-division-decimale` | `triangles-semblables` |
| 87 | `problemes-de-division-euclidienne` — Problèmes de partage et de paquets | Sixième | `division-euclidienne-et-division-decimale` | `triangles-semblables` |
| 88 | `bilan-division-euclidienne-et-division-decimale` — Bilan — Diviser des entiers et des décimaux _(synthèse)_ | Sixième | `division-euclidienne-et-division-decimale` | unité division-euclidienne-et-division-decimale complète |
| 89 | `reconnaitre-une-situation-de-proportionnalite` — Reconnaître une situation de proportionnalité | Sixième | `proportionnalite-et-echelles` | `triangles-semblables` |
| 90 | `resoudre-un-probleme-de-proportionnalite` — Résoudre un problème de proportionnalité | Sixième | `proportionnalite-et-echelles` | `triangles-semblables` |
| 91 | `distance-et-milieu-d-un-segment` — Distance entre deux points et milieu d’un segment | Sixième | `droites-distances-et-cercles` | `triangles-semblables` |
| 92 | `tracer-des-perpendiculaires-et-des-paralleles` — Angles droits, perpendiculaires et parallèles | Sixième | `droites-distances-et-cercles` | `triangles-semblables` |
| 93 | `mediatrice-d-un-segment` — La médiatrice d’un segment | Sixième | `mediatrice-et-triangles` | `triangles-semblables` |
| 94 | `nommer-et-classer-les-angles` — Nommer et classer les angles | Sixième | `les-angles-et-la-bissectrice` | `triangles-semblables` |
| 95 | `bissectrice-d-un-angle` — La bissectrice d’un angle | Sixième | `les-angles-et-la-bissectrice` | `triangles-semblables` |
| 96 | `construire-un-triangle-de-mesures-donnees` — Construire un triangle | Sixième | `mediatrice-et-triangles` | `triangles-semblables` |
| 97 | `angles-d-un-triangle-et-angle-plat` — La somme des angles d’un triangle | Sixième | `mediatrice-et-triangles` | `triangles-semblables` |
| 98 | `symetrique-d-un-point` — Le symétrique d’un point | Sixième | `symetrie-par-rapport-a-une-droite` | `triangles-semblables` |
| 99 | `diviser-par-un-decimal` — Diviser par un nombre décimal | Cinquième | `operations-et-divisibilite` | `triangles-semblables` |
| 100 | `bilan-operations-et-divisibilite` — Bilan — Opérations, multiples et diviseurs _(synthèse)_ | Cinquième | `operations-et-divisibilite` | unité operations-et-divisibilite complète |
| 101 | `proportionnel-ou-pas` — Proportionnel ou pas ? | Cinquième | `proportionnalite-et-pourcentages` | `triangles-semblables` |
| 102 | `coefficient-de-proportionnalite` — Le coefficient : prix unitaire et échelle | Cinquième | `proportionnalite-et-pourcentages` | `triangles-semblables` |
| 103 | `nommer-et-mesurer-des-angles` — Angles voisins, angles opposés : nommer les angles d’une figure | Cinquième | `demi-tour-et-angles` | `triangles-semblables` |
| 104 | `somme-des-angles-d-un-triangle` — Pourquoi 180° ? La somme des angles d’un triangle | Cinquième | `triangles-et-droites-remarquables` | `triangles-semblables` |
| 105 | `construire-un-triangle-avec-peu-de-donnees` — Construire un triangle avec peu de données | Cinquième | `triangles-et-droites-remarquables` | `triangles-semblables` |
| 106 | `construire-un-triangle` — Construire un triangle à partir de trois mesures | Quatrième | `triangles-egaux-et-constructions` | `triangles-semblables` |
| 107 | `decouvrir-les-nombres-relatifs` — Au-dessous de zéro : les nombres relatifs | Cinquième | `nombres-relatifs-et-sommes` | `thales-configuration-papillon` |
| 108 | `additionner-des-relatifs` — Additionner des nombres relatifs | Cinquième | `nombres-relatifs-et-sommes` | `thales-configuration-papillon` |
| 109 | `produit-de-relatifs` — Multiplier des nombres relatifs | Quatrième | `relatifs-et-fractions` | `thales-configuration-papillon` |
| 110 | `reciproque-de-thales` — Prouver que deux droites sont parallèles | Troisième | `thales-et-triangles-semblables` | `reciproque-de-thales` |
| 111 | `vers-le-brevet-thales-et-triangles-semblables` — Vers le brevet — Thalès et triangles semblables _(synthèse)_ | Troisième | `thales-et-triangles-semblables` | unité thales-et-triangles-semblables complète |
| 112 | `ranger-des-fractions-et-des-nombres-mixtes` — Comparer et ranger des fractions | Sixième | `fractions-et-pourcentages` | `calculer-avec-des-fractions` |
| 113 | `fraction-et-division` — Une fraction, c’est une division | Sixième | `fractions-et-quotients` | `calculer-avec-des-fractions` |
| 114 | `additionner-et-soustraire-des-fractions-simples` — Additionner et soustraire des fractions | Sixième | `fractions-et-pourcentages` | `calculer-avec-des-fractions` |
| 115 | `ecrire-des-fractions-egales` — Des fractions égales | Sixième | `fractions-et-pourcentages` | `calculer-avec-des-fractions` |
| 116 | `prendre-une-fraction-d-un-nombre` — Prendre une fraction d’un nombre | Sixième | `fractions-et-pourcentages` | `calculer-avec-des-fractions` |
| 117 | `placer-des-fractions-sur-une-demi-droite` — Graduer et placer des fractions | Sixième | `fractions-et-quotients` | `calculer-avec-des-fractions` |
| 118 | `comparer-des-fractions` — Comparer des fractions | Cinquième | `fractions-ecrire-comparer-additionner` | `calculer-avec-des-fractions` |
| 119 | `problemes-de-fractions-en-barres` — Des problèmes de parts avec des barres | Cinquième | `fractions-ecrire-comparer-additionner` | `calculer-avec-des-fractions` |
| 120 | `calculer-avec-des-fractions` — Résoudre des problèmes avec des fractions | Troisième | `resoudre-des-equations` | `calculer-avec-des-fractions` |
| 121 | `completer-une-multiplication-a-trou` — Le nombre qui manque : b × … = a | Sixième | `fractions-et-quotients` | `mettre-un-probleme-en-equation` |
| 122 | `bilan-fractions-et-quotients` — Bilan — Fractions et quotients _(synthèse)_ | Sixième | `fractions-et-quotients` | unité fractions-et-quotients complète |
| 123 | `schematiser-un-probleme-en-barres` — Représenter un problème par des barres | Sixième | `schemas-en-barres-et-motifs` | `mettre-un-probleme-en-equation` |
| 124 | `soustraire-des-relatifs` — Soustraire un nombre relatif | Cinquième | `nombres-relatifs-et-sommes` | `mettre-un-probleme-en-equation` |
| 125 | `ecritures-d-une-fraction` — Un nombre, plusieurs écritures | Cinquième | `fractions-ecrire-comparer-additionner` | `mettre-un-probleme-en-equation` |
| 126 | `bilan-fractions-ecrire-comparer-additionner` — Bilan — Fractions : écrire, comparer, additionner _(synthèse)_ | Cinquième | `fractions-ecrire-comparer-additionner` | unité fractions-ecrire-comparer-additionner complète |
| 127 | `tester-une-egalite` — Vraie ou fausse ? Tester une égalité | Cinquième | `premieres-equations` | `mettre-un-probleme-en-equation` |
| 128 | `nombre-cache-et-lettre-inconnue` — Le nombre caché : mettre en équation | Cinquième | `premieres-equations` | `mettre-un-probleme-en-equation` |
| 129 | `resoudre-par-operation-inverse` — Résoudre x + b = c et ax = c | Cinquième | `premieres-equations` | `mettre-un-probleme-en-equation` |
| 130 | `mettre-un-probleme-en-equation` — Mettre un problème en équation | Troisième | `resoudre-des-equations` | `mettre-un-probleme-en-equation` |
| 131 | `equation-produit-nul` — Résoudre une équation produit nul | Troisième | `resoudre-des-equations` | `equation-produit-nul` |
| 132 | `carres-parfaits-et-racine-carree` — La racine carrée d’un nombre | Quatrième | `racine-carree-et-pythagore` | `equation-x-carre-egal-a` |
| 133 | `equation-x-carre-egal-a` — Résoudre l’équation x² = a | Troisième | `resoudre-des-equations` | `equation-x-carre-egal-a` |
| 134 | `vers-le-brevet-resoudre-des-equations` — Vers le brevet — Résoudre des équations _(synthèse)_ | Troisième | `resoudre-des-equations` | unité resoudre-des-equations complète |
| 135 | `en-fonction-de` — Une grandeur en fonction d’une autre | Cinquième | `grandeurs-en-fonction` | `notion-de-fonction` |
| 136 | `de-la-formule-au-tableau` — D’une formule à un tableau de valeurs | Cinquième | `grandeurs-en-fonction` | `notion-de-fonction` |
| 137 | `notion-de-fonction` — Qu’est-ce qu’une fonction ? Image et antécédent | Troisième | `la-notion-de-fonction` | `notion-de-fonction` |
| 138 | `lire-et-construire-des-diagrammes` — Lire un tableau, un diagramme, une courbe | Sixième | `donnees-tableaux-et-hasard` | `lire-une-fonction` |
| 139 | `recueillir-des-donnees-dans-un-tableau` — Enquêter et ranger des données dans un tableau | Sixième | `donnees-tableaux-et-hasard` | `lire-une-fonction` |
| 140 | `tableau-de-proportionnalite` — Le tableau de proportionnalité | Sixième | `proportionnalite-et-echelles` | `lire-une-fonction` |
| 141 | `reperer-et-placer-des-points` — Se repérer dans le plan et placer des points | Cinquième | `grandeurs-en-fonction` | `lire-une-fonction` |
| 142 | `lire-une-fonction` — Lire une fonction dans un tableau ou sur une courbe | Troisième | `la-notion-de-fonction` | `lire-une-fonction` |
| 143 | `antecedent-par-le-calcul` — Trouver un antécédent par le calcul | Troisième | `la-notion-de-fonction` | `antecedent-par-le-calcul` |
| 144 | `vers-le-brevet-la-notion-de-fonction` — Vers le brevet — La notion de fonction _(synthèse)_ | Troisième | `la-notion-de-fonction` | unité la-notion-de-fonction complète |
| 145 | `puissances-d-exposant-negatif` — Les puissances d’exposant négatif | Troisième | `puissances-et-racines` | `puissances-d-exposant-negatif` |
| 146 | `notation-scientifique-en-probleme` — Très grand, très petit : la notation scientifique | Troisième | `puissances-et-racines` | `notation-scientifique-en-probleme` |
| 147 | `racine-carree-en-probleme` — Utiliser la racine carrée pour calculer une longueur | Troisième | `puissances-et-racines` | `racine-carree-en-probleme` |
| 148 | `vers-le-brevet-puissances-et-racines` — Vers le brevet — Puissances et racine carrée _(synthèse)_ | Troisième | `puissances-et-racines` | unité puissances-et-racines complète |
| 149 | `cosinus-sinus-tangente` — Cosinus, sinus et tangente d’un angle | Troisième | `trigonometrie` | `cosinus-sinus-tangente` |
| 150 | `calculer-un-angle` — Calculer un angle dans un triangle rectangle | Troisième | `trigonometrie` | `calculer-un-angle` |
| 151 | `resoudre-un-triangle-rectangle` — Résoudre un triangle rectangle | Troisième | `trigonometrie` | `resoudre-un-triangle-rectangle` |
| 152 | `vers-le-brevet-trigonometrie` — Vers le brevet — Trigonométrie _(synthèse)_ | Troisième | `trigonometrie` | unité trigonometrie complète |
| 153 | `perimetre-du-disque` — Le périmètre d’un disque et le nombre π | Sixième | `perimetres-et-aires` | `fonction-lineaire` |
| 154 | `fonction-lineaire` — Fonction linéaire et proportionnalité | Troisième | `fonctions-lineaires-et-affines` | `fonction-lineaire` |
| 155 | `fonction-affine` — Fonction affine et sa droite | Troisième | `fonctions-lineaires-et-affines` | `fonction-affine` |
| 156 | `lire-et-appliquer-un-pourcentage` — Les pourcentages | Sixième | `fractions-et-pourcentages` | `pourcentage-d-evolution` |
| 157 | `pourcentage-d-evolution` — Augmenter ou baisser d’un pourcentage | Troisième | `fonctions-lineaires-et-affines` | `pourcentage-d-evolution` |
| 158 | `modeliser-avec-une-fonction` — Choisir une fonction pour résoudre un problème | Troisième | `fonctions-lineaires-et-affines` | `modeliser-avec-une-fonction` |
| 159 | `vers-le-brevet-fonctions-lineaires-et-affines` — Vers le brevet — Fonctions linéaires et affines _(synthèse)_ | Troisième | `fonctions-lineaires-et-affines` | unité fonctions-lineaires-et-affines complète |
| 160 | `etendue-d-une-serie` — Comparer des séries : moyenne, médiane, étendue | Troisième | `statistiques-et-probabilites` | `etendue-d-une-serie` |
| 161 | `histogramme` — Lire et tracer un histogramme | Troisième | `statistiques-et-probabilites` | `histogramme` |
| 162 | `echelle-des-probabilites` — Du certain à l’impossible : l’échelle des probabilités | Sixième | `donnees-tableaux-et-hasard` | `probabilite-une-epreuve` |
| 163 | `calculer-une-probabilite-simple` — Calculer une probabilité | Sixième | `donnees-tableaux-et-hasard` | `probabilite-une-epreuve` |
| 164 | `experiences-aleatoires-et-evenements` — Le hasard : expériences, issues, évènements | Cinquième | `donnees-et-hasard` | `probabilite-une-epreuve` |
| 165 | `une-chance-sur-quatre` — Une chance sur quatre : attribuer une probabilité | Cinquième | `donnees-et-hasard` | `probabilite-une-epreuve` |
| 166 | `probabilite-une-epreuve` — Calculer une probabilité en comptant les issues | Troisième | `statistiques-et-probabilites` | `probabilite-une-epreuve` |
| 167 | `probabilite-deux-epreuves` — Deux tirages : le tableau à double entrée | Troisième | `statistiques-et-probabilites` | `probabilite-deux-epreuves` |
| 168 | `frequence-et-probabilite` — Simuler le hasard : fréquences et probabilité | Troisième | `statistiques-et-probabilites` | `frequence-et-probabilite` |
| 169 | `vers-le-brevet-statistiques-et-probabilites` — Vers le brevet — Statistiques et probabilités _(synthèse)_ | Troisième | `statistiques-et-probabilites` | unité statistiques-et-probabilites complète |
| 170 | `instructions-et-sequences` — Instructions et séquences | Sixième | `instructions-sequences-et-chemins` | `programmer-des-blocs-personnalises` |
| 171 | `repeter-une-sequence` — Répéter une séquence d’instructions | Sixième | `instructions-sequences-et-chemins` | `programmer-des-blocs-personnalises` |
| 172 | `sequencer-des-instructions` — Des instructions dans le bon ordre | Cinquième | `programmer-sequences-et-boucles` | `programmer-des-blocs-personnalises` |
| 173 | `boucle-repeter-et-parametres` — Répéter n fois : la boucle | Cinquième | `programmer-sequences-et-boucles` | `programmer-des-blocs-personnalises` |
| 174 | `conditions-si-alors` — Si … alors : un script qui décide | Quatrième | `programmer-des-lutins` | `programmer-des-blocs-personnalises` |
| 175 | `ordonner-des-blocs` — Ordonner des blocs pour tracer une figure | Quatrième | `programmer-des-lutins` | `programmer-des-blocs-personnalises` |
| 176 | `programmer-des-blocs-personnalises` — Découper un programme en blocs | Troisième | `programmer-avec-des-blocs` | `programmer-des-blocs-personnalises` |
| 177 | `boucles-et-conditions` — Boucles « jusqu’à » et conditions | Troisième | `programmer-avec-des-blocs` | `boucles-et-conditions` |
| 178 | `lutins-et-evenements` — Déclencher un script par un événement | Quatrième | `programmer-des-lutins` | `scripts-en-parallele` |
| 179 | `bilan-programmer-des-lutins` — Bilan — Programmer : boucles, conditions et variables _(synthèse)_ | Quatrième | `programmer-des-lutins` | unité programmer-des-lutins complète |
| 180 | `scripts-en-parallele` — Faire interagir des lutins | Troisième | `programmer-avec-des-blocs` | `scripts-en-parallele` |
| 181 | `vers-le-brevet-programmer-avec-des-blocs` — Vers le brevet — Programmer : blocs, boucles et scripts _(synthèse)_ | Troisième | `programmer-avec-des-blocs` | unité programmer-avec-des-blocs complète |
| 182 | `trouver-les-axes-de-symetrie` — Les axes de symétrie d’une figure | Sixième | `symetrie-par-rapport-a-une-droite` | `rotation` |
| 183 | `cercle-et-disque` — Le cercle et le disque, des points à la même distance | Sixième | `droites-distances-et-cercles` | `rotation` |
| 184 | `bilan-droites-distances-et-cercles` — Bilan — Droites, distances et cercles _(synthèse)_ | Sixième | `droites-distances-et-cercles` | unité droites-distances-et-cercles complète |
| 185 | `construire-le-symetrique-d-une-figure` — Construire le symétrique d’une figure | Sixième | `symetrie-par-rapport-a-une-droite` | `rotation` |
| 186 | `rotation` — Faire tourner une figure : la rotation | Troisième | `rotations-et-homotheties` | `rotation` |
| 187 | `homothetie` — Agrandir depuis un point : l’homothétie | Troisième | `rotations-et-homotheties` | `homothetie` |
| 188 | `effet-d-une-homothetie` — Longueurs, aires et volumes après une homothétie | Troisième | `rotations-et-homotheties` | `effet-d-une-homothetie` |
| 189 | `frises-pavages-rosaces` — Frises, pavages et rosaces | Troisième | `rotations-et-homotheties` | `frises-pavages-rosaces` |
| 190 | `demontrer-en-geometrie` — Rédiger une démonstration en géométrie | Troisième | `rotations-et-homotheties` | `demontrer-en-geometrie` |
| 191 | `vers-le-brevet-rotations-et-homotheties` — Vers le brevet — Rotations et homothéties _(synthèse)_ | Troisième | `rotations-et-homotheties` | unité rotations-et-homotheties complète |
| 192 | `volume-en-centimetres-cubes` — Le volume en centimètres cubes | Sixième | `solides-cubes-et-volumes` | `volume-boule-et-assemblages` |
| 193 | `litres-et-centimetres-cubes` — Litres et centimètres cubes | Cinquième | `solides-et-volumes` | `volume-boule-et-assemblages` |
| 194 | `hauteurs-et-aire-d-un-triangle` — Hauteurs et aire d’un triangle | Cinquième | `triangles-et-droites-remarquables` | `volume-boule-et-assemblages` |
| 195 | `aire-du-parallelogramme` — Aire du parallélogramme et de figures complexes | Cinquième | `parallelogrammes-et-aires` | `volume-boule-et-assemblages` |
| 196 | `volume-boule-et-assemblages` — Volume d’une boule et de solides assemblés | Troisième | `grandeurs-et-volumes` | `volume-boule-et-assemblages` |
| 197 | `grandeurs-composees` — Vitesse, débit, masse volumique | Troisième | `grandeurs-et-volumes` | `grandeurs-composees` |
| 198 | `conversions-grandeurs-composees` — Convertir des vitesses, des débits et des volumes | Troisième | `grandeurs-et-volumes` | `conversions-grandeurs-composees` |
| 199 | `vers-le-brevet-grandeurs-et-volumes` — Vers le brevet — Vitesses, débits et volumes _(synthèse)_ | Troisième | `grandeurs-et-volumes` | unité grandeurs-et-volumes complète |
| 200 | `se-reperer-sur-une-sphere` — Se repérer sur une sphère : latitude et longitude | Troisième | `representer-l-espace` | `se-reperer-sur-une-sphere` |
| 201 | `reconnaitre-les-solides` — Reconnaître les solides | Sixième | `solides-cubes-et-volumes` | `representations-des-solides` |
| 202 | `vues-d-un-assemblage-de-cubes` — Un assemblage de cubes vu de face, de dessus, de côté | Sixième | `solides-cubes-et-volumes` | `representations-des-solides` |
| 203 | `vues-d-empilements-de-cubes` — Vues d’un empilement de cubes | Cinquième | `solides-et-volumes` | `representations-des-solides` |
| 204 | `perspective-cavaliere` — La perspective cavalière | Cinquième | `solides-et-volumes` | `representations-des-solides` |
| 205 | `representations-des-solides` — Patrons, perspective et vues d’un solide | Troisième | `representer-l-espace` | `representations-des-solides` |
| 206 | `sections-planes` — Couper un solide : les sections planes | Troisième | `representer-l-espace` | `sections-planes` |
| 207 | `vers-le-brevet-representer-l-espace` — Vers le brevet — Représenter l’espace _(synthèse)_ | Troisième | `representer-l-espace` | unité representer-l-espace complète |

## Phase C — depuis les leçons de Quatrième (23)

| # | leçon | classe | unité | déclenchée par |
|---:|---|---|---|---|
| 208 | `quotient-de-relatifs` — Diviser des nombres relatifs | Quatrième | `relatifs-et-fractions` | `quotient-de-relatifs` |
| 209 | `comparer-des-nombres-relatifs` — Comparer et ranger des nombres relatifs | Cinquième | `nombres-relatifs-et-sommes` | `comparer-et-additionner-des-fractions` |
| 210 | `multiplier-des-fractions` — Multiplier des fractions | Quatrième | `relatifs-et-fractions` | `multiplier-des-fractions` |
| 211 | `inverse-et-division` — Diviser par une fraction : l’inverse | Quatrième | `relatifs-et-fractions` | `inverse-et-division` |
| 212 | `fractions-en-probleme` — Fractions de fractions : des problèmes de partage | Quatrième | `relatifs-et-fractions` | `fractions-en-probleme` |
| 213 | `bilan-relatifs-et-fractions` — Bilan — Relatifs et fractions : multiplier et diviser _(synthèse)_ | Quatrième | `relatifs-et-fractions` | unité relatifs-et-fractions complète |
| 214 | `encadrer-une-racine-carree` — Encadrer et approcher une racine carrée | Quatrième | `racine-carree-et-pythagore` | `encadrer-une-racine-carree` |
| 215 | `reciproque-de-pythagore` — Prouver qu’un triangle est rectangle | Quatrième | `racine-carree-et-pythagore` | `reciproque-de-pythagore` |
| 216 | `bilan-racine-carree-et-pythagore` — Bilan — Racine carrée et théorème de Pythagore _(synthèse)_ | Quatrième | `racine-carree-et-pythagore` | unité racine-carree-et-pythagore complète |
| 217 | `developper-avec-la-distributivite` — Développer avec la distributivité | Quatrième | `calcul-litteral-et-equations` | `developper-avec-la-distributivite` |
| 218 | `factoriser-avec-la-distributivite` — Factoriser une somme | Quatrième | `calcul-litteral-et-equations` | `factoriser-avec-la-distributivite` |
| 219 | `bilan-calcul-litteral-et-equations` — Bilan — Calcul littéral et équations _(synthèse)_ | Quatrième | `calcul-litteral-et-equations` | unité calcul-litteral-et-equations complète |
| 220 | `protocole-de-construction` — Écrire un programme de construction | Quatrième | `triangles-egaux-et-constructions` | `protocole-de-construction` |
| 221 | `bilan-triangles-egaux-et-constructions` — Bilan — Triangles égaux et constructions _(synthèse)_ | Quatrième | `triangles-egaux-et-constructions` | unité triangles-egaux-et-constructions complète |
| 222 | `ordres-de-grandeur` — Ordres de grandeur : de l’atome à la Lune | Quatrième | `puissances-et-ordres-de-grandeur` | `ordres-de-grandeur` |
| 223 | `bilan-puissances-et-ordres-de-grandeur` — Bilan — Puissances et ordres de grandeur _(synthèse)_ | Quatrième | `puissances-et-ordres-de-grandeur` | unité puissances-et-ordres-de-grandeur complète |
| 224 | `parallelisme-par-thales` — Démontrer que deux droites sont parallèles | Quatrième | `agrandissements-thales-et-cosinus` | `parallelisme-par-thales` |
| 225 | `angle-avec-le-cosinus` — Calculer un angle avec le cosinus | Quatrième | `agrandissements-thales-et-cosinus` | `angle-avec-le-cosinus` |
| 226 | `bilan-agrandissements-thales-et-cosinus` — Bilan — Agrandissements, Thalès et cosinus _(synthèse)_ | Quatrième | `agrandissements-thales-et-cosinus` | unité agrandissements-thales-et-cosinus complète |
| 227 | `definir-le-parallelogramme` — Le parallélogramme : des côtés opposés parallèles | Cinquième | `parallelogrammes-et-aires` | `translation-et-parallelogramme` |
| 228 | `proprietes-du-parallelogramme` — Diagonales et côtés : les propriétés du parallélogramme | Cinquième | `parallelogrammes-et-aires` | `translation-et-parallelogramme` |
| 229 | `translation-et-parallelogramme` — Translation et parallélogramme | Quatrième | `translations-et-frises` | `translation-et-parallelogramme` |
| 230 | `bilan-translations-et-frises` — Bilan — Translations _(synthèse)_ | Quatrième | `translations-et-frises` | unité translations-et-frises complète |

## Phase D — depuis les leçons de Cinquième (35)

| # | leçon | classe | unité | déclenchée par |
|---:|---|---|---|---|
| 231 | `ce-que-conserve-le-demi-tour` — Ce que conserve le demi-tour | Cinquième | `demi-tour-et-angles` | `ce-que-conserve-le-demi-tour` |
| 232 | `prouver-que-deux-droites-sont-paralleles` — Prouver que deux droites sont parallèles | Cinquième | `demi-tour-et-angles` | `prouver-que-deux-droites-sont-paralleles` |
| 233 | `bilan-demi-tour-et-angles` — Bilan — Demi-tour et angles _(synthèse)_ | Cinquième | `demi-tour-et-angles` | unité demi-tour-et-angles complète |
| 234 | `multiplier-une-fraction-par-un-entier` — Fraction fois entier, et problèmes de fractions | Sixième | `fractions-et-pourcentages` | `problemes-de-fractions-en-barres` |
| 235 | `bilan-fractions-et-pourcentages` — Bilan — Calculer avec des fractions et des pourcentages _(synthèse)_ | Sixième | `fractions-et-pourcentages` | unité fractions-et-pourcentages complète |
| 236 | `angles-des-triangles-particuliers` — Les angles des triangles particuliers | Sixième | `mediatrice-et-triangles` | `somme-des-angles-d-un-triangle` |
| 237 | `mediatrices-concourantes-d-un-triangle` — Le cercle qui passe par les trois sommets | Sixième | `mediatrice-et-triangles` | `cercle-circonscrit-a-un-triangle` |
| 238 | `cercle-circonscrit-a-un-triangle` — Le cercle qui passe par les trois sommets | Cinquième | `triangles-et-droites-remarquables` | `cercle-circonscrit-a-un-triangle` |
| 239 | `medianes-et-aires-egales` — Les médianes partagent en aires égales | Cinquième | `triangles-et-droites-remarquables` | `medianes-et-aires-egales` |
| 240 | `bilan-triangles-et-droites-remarquables` — Bilan — Triangles : angles, constructions, droites remarquables _(synthèse)_ | Cinquième | `triangles-et-droites-remarquables` | unité triangles-et-droites-remarquables complète |
| 241 | `comparer-frequence-et-probabilite` — Le hasard à l’épreuve : répéter une expérience | Sixième | `donnees-tableaux-et-hasard` | `repeter-une-experience-aleatoire` |
| 242 | `repeter-une-experience-aleatoire` — Lancer vingt fois : fréquences et hasard | Cinquième | `donnees-et-hasard` | `repeter-une-experience-aleatoire` |
| 243 | `bilan-donnees-et-hasard` — Bilan — Données et hasard _(synthèse)_ | Cinquième | `donnees-et-hasard` | unité donnees-et-hasard complète |
| 244 | `enchainer-additions-et-soustractions-de-relatifs` — Des suites d’additions et de soustractions | Cinquième | `nombres-relatifs-et-sommes` | `enchainer-additions-et-soustractions-de-relatifs` |
| 245 | `bilan-nombres-relatifs-et-sommes` — Bilan — Nombres relatifs _(synthèse)_ | Cinquième | `nombres-relatifs-et-sommes` | unité nombres-relatifs-et-sommes complète |
| 246 | `quadrilateres-particuliers` — Rectangle, carré, losange | Sixième | `symetrie-par-rapport-a-une-droite` | `rectangle-losange-carre` |
| 247 | `bilan-symetrie-par-rapport-a-une-droite` — Bilan — La symétrie axiale _(synthèse)_ | Sixième | `symetrie-par-rapport-a-une-droite` | unité symetrie-par-rapport-a-une-droite complète |
| 248 | `rectangle-losange-carre` — Rectangle, losange, carré : des parallélogrammes particuliers | Cinquième | `parallelogrammes-et-aires` | `rectangle-losange-carre` |
| 249 | `utiliser-une-echelle-graphique` — Lire un plan avec une échelle graphique | Sixième | `proportionnalite-et-echelles` | `convertir-des-aires-sur-une-carte` |
| 250 | `bilan-proportionnalite-et-echelles` — Bilan — La proportionnalité _(synthèse)_ | Sixième | `proportionnalite-et-echelles` | unité proportionnalite-et-echelles complète |
| 251 | `convertir-des-longueurs` — Les unités de longueur | Sixième | `perimetres-et-aires` | `convertir-des-aires-sur-une-carte` |
| 252 | `convertir-des-aires` — Convertir des aires | Sixième | `perimetres-et-aires` | `convertir-des-aires-sur-une-carte` |
| 253 | `convertir-des-aires-sur-une-carte` — Unités d’aire et cartes à l’échelle | Cinquième | `parallelogrammes-et-aires` | `convertir-des-aires-sur-une-carte` |
| 254 | `bilan-parallelogrammes-et-aires` — Bilan — Parallélogrammes et aires _(synthèse)_ | Cinquième | `parallelogrammes-et-aires` | unité parallelogrammes-et-aires complète |
| 255 | `vitesse-moyenne-et-durees` — Vitesse moyenne et durées | Cinquième | `proportionnalite-et-pourcentages` | `vitesse-moyenne-et-durees` |
| 256 | `bilan-proportionnalite-et-pourcentages` — Bilan — Proportionnalité et pourcentages _(synthèse)_ | Cinquième | `proportionnalite-et-pourcentages` | unité proportionnalite-et-pourcentages complète |
| 257 | `problemes-et-equations-simples` — Résoudre un problème avec une équation | Cinquième | `premieres-equations` | `problemes-et-equations-simples` |
| 258 | `bilan-premieres-equations` — Bilan — Premières équations _(synthèse)_ | Cinquième | `premieres-equations` | unité premieres-equations complète |
| 259 | `reconnaitre-la-proportionnalite-sur-un-graphique` — Proportionnalité et graphique | Cinquième | `grandeurs-en-fonction` | `reconnaitre-la-proportionnalite-sur-un-graphique` |
| 260 | `bilan-grandeurs-en-fonction` — Bilan — Une grandeur en fonction d’une autre _(synthèse)_ | Cinquième | `grandeurs-en-fonction` | unité grandeurs-en-fonction complète |
| 261 | `patrons-de-solides-droits` — Patrons du pavé, du prisme et du cylindre | Cinquième | `solides-et-volumes` | `patrons-de-solides-droits` |
| 262 | `bilan-solides-et-volumes` — Bilan — Solides et volumes _(synthèse)_ | Cinquième | `solides-et-volumes` | unité solides-et-volumes complète |
| 263 | `entrees-et-sorties-d-un-programme` — Entrées et sorties d’un programme | Cinquième | `programmer-sequences-et-boucles` | `entrees-et-sorties-d-un-programme` |
| 264 | `formules-en-blocs` — Une formule en blocs | Cinquième | `programmer-sequences-et-boucles` | `formules-en-blocs` |
| 265 | `bilan-programmer-sequences-et-boucles` — Bilan — Programmer : séquences, formules, boucles _(synthèse)_ | Cinquième | `programmer-sequences-et-boucles` | unité programmer-sequences-et-boucles complète |

## Phase E — depuis les leçons de Sixième (18)

| # | leçon | classe | unité | déclenchée par |
|---:|---|---|---|---|
| 266 | `angles-opposes-adjacents-supplementaires` — Angles adjacents, opposés par le sommet, supplémentaires | Sixième | `les-angles-et-la-bissectrice` | `angles-opposes-adjacents-supplementaires` |
| 267 | `bilan-les-angles-et-la-bissectrice` — Bilan — Les angles _(synthèse)_ | Sixième | `les-angles-et-la-bissectrice` | unité les-angles-et-la-bissectrice complète |
| 268 | `perimetre-de-figures-composees` — Périmètres de figures composées | Sixième | `perimetres-et-aires` | `perimetre-de-figures-composees` |
| 269 | `bilan-perimetres-et-aires` — Bilan — Périmètres et aires _(synthèse)_ | Sixième | `perimetres-et-aires` | unité perimetres-et-aires complète |
| 270 | `problemes-de-mediatrice` — Trouver un point à égale distance | Sixième | `mediatrice-et-triangles` | `problemes-de-mediatrice` |
| 271 | `bilan-mediatrice-et-triangles` — Bilan — Médiatrice et triangles _(synthèse)_ | Sixième | `mediatrice-et-triangles` | unité mediatrice-et-triangles complète |
| 272 | `filtrer-les-donnees-d-un-tableau` — Choisir en filtrant un tableau | Sixième | `donnees-tableaux-et-hasard` | `filtrer-les-donnees-d-un-tableau` |
| 273 | `bilan-donnees-tableaux-et-hasard` — Bilan — Données et probabilités _(synthèse)_ | Sixième | `donnees-tableaux-et-hasard` | unité donnees-tableaux-et-hasard complète |
| 274 | `calculer-un-horaire-ou-une-duree` — Calculer un horaire ou une durée | Sixième | `horaires-et-durees` | `calculer-un-horaire-ou-une-duree` |
| 275 | `convertir-des-durees` — Convertir des durées | Sixième | `horaires-et-durees` | `convertir-des-durees` |
| 276 | `trajets-a-vitesse-constante` — Voyager à vitesse constante | Sixième | `horaires-et-durees` | `trajets-a-vitesse-constante` |
| 277 | `bilan-horaires-et-durees` — Bilan — Horaires et durées _(synthèse)_ | Sixième | `horaires-et-durees` | unité horaires-et-durees complète |
| 278 | `trouver-des-nombres-inconnus` — Plusieurs nombres inconnus | Sixième | `schemas-en-barres-et-motifs` | `trouver-des-nombres-inconnus` |
| 279 | `bilan-schemas-en-barres-et-motifs` — Bilan — Problèmes à nombres inconnus _(synthèse)_ | Sixième | `schemas-en-barres-et-motifs` | unité schemas-en-barres-et-motifs complète |
| 280 | `patron-et-perspective-du-pave` — Patron et perspective d’un pavé droit | Sixième | `solides-cubes-et-volumes` | `patron-et-perspective-du-pave` |
| 281 | `bilan-solides-cubes-et-volumes` — Bilan — Solides et volumes _(synthèse)_ | Sixième | `solides-cubes-et-volumes` | unité solides-cubes-et-volumes complète |
| 282 | `programmer-un-chemin` — Programmer un chemin | Sixième | `instructions-sequences-et-chemins` | `programmer-un-chemin` |
| 283 | `bilan-instructions-sequences-et-chemins` — Bilan — Premiers pas en programmation _(synthèse)_ | Sixième | `instructions-sequences-et-chemins` | unité instructions-sequences-et-chemins complète |

## Renvois en avant dans une même classe (0)

La leçon de gauche suppose un item que le catalogue n’enseigne que PLUS LOIN : elle le rappelle elle-même, sans le construire.

| leçon | suppose | enseigné plus loin dans |
|---|---|---|

