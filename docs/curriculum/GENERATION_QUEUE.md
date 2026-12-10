# File de génération des leçons du collège

> **Généré** par `scripts/learning-net-queue.mjs` depuis le réseau des compétences — ne pas éditer à la main.
> **Phase A d’abord** : ce dont l’élève de la classe d’ancrage (Troisième) a besoin MAINTENANT — ses unités dans
> l’ordre du catalogue ; pour chaque leçon, ses prérequis DIRECTS des classes antérieures, pris dans la classe la plus récente.
> Ensuite : les chaînes complètes des leçons, de la classe d’ancrage à la première ; les leçons isolées en dernier.
> Contrat : `docs/architecture/LEARNING_NET.md` §4.

**200** leçons à générer.

## Phase A — ce dont la classe d’ancrage a besoin maintenant, unité par unité (49)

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

### Unité 5 — La notion de fonction (5)

| # | leçon | classe | unité | déclenchée par |
|---:|---|---|---|---|
| 16 | `valeur-d-une-expression-avec-puissances` — Remplacer la lettre : la valeur d’une expression | Cinquième | `puissances-et-calcul-litteral` | `notion-de-fonction` |
| 17 | `formule-d-une-dependance` — Exprimer une grandeur par une formule | Quatrième | `une-grandeur-en-fonction-d-une-autre` | `notion-de-fonction` |
| 18 | `se-reperer-dans-un-pave` — Se repérer dans un pavé droit | Quatrième | `pyramides-cones-et-reperage` | `lire-une-fonction` |
| 19 | `representer-une-dependance` — Tracer le graphique d’une dépendance | Quatrième | `une-grandeur-en-fonction-d-une-autre` | `lire-une-fonction` |
| 20 | `lire-un-graphique` — Lire un graphique dans les deux sens | Quatrième | `une-grandeur-en-fonction-d-une-autre` | `lire-une-fonction` |

### Unité 6 — Puissances et racine carrée (3)

| # | leçon | classe | unité | déclenchée par |
|---:|---|---|---|---|
| 21 | `puissances-d-un-nombre` — Écrire un produit répété avec une puissance | Quatrième | `puissances-et-ordres-de-grandeur` | `puissances-d-exposant-negatif` |
| 22 | `puissances-de-dix` — Puissances de 10 et préfixes | Quatrième | `puissances-et-ordres-de-grandeur` | `puissances-d-exposant-negatif` |
| 23 | `notation-scientifique` — Écrire et comparer en notation scientifique | Quatrième | `puissances-et-ordres-de-grandeur` | `notation-scientifique-en-probleme` |

### Unité 7 — Trigonométrie (1)

| # | leçon | classe | unité | déclenchée par |
|---:|---|---|---|---|
| 24 | `cosinus-d-un-angle` — Le cosinus d’un angle aigu | Quatrième | `agrandissements-thales-et-cosinus` | `cosinus-sinus-tangente` |

### Unité 8 — Fonctions linéaires et affines (3)

| # | leçon | classe | unité | déclenchée par |
|---:|---|---|---|---|
| 25 | `proportionnalite-sur-un-graphique` — Reconnaître la proportionnalité sur un graphique | Quatrième | `proportionnalite-et-grandeurs-composees` | `fonction-lineaire` |
| 26 | `formule-de-proportionnalite` — Utiliser une formule de proportionnalité | Quatrième | `proportionnalite-et-grandeurs-composees` | `fonction-lineaire` |
| 27 | `proportions-et-pourcentages` — Proportions et pourcentages | Cinquième | `proportionnalite-et-pourcentages` | `pourcentage-d-evolution` |

### Unité 9 — Statistiques et probabilités (9)

| # | leçon | classe | unité | déclenchée par |
|---:|---|---|---|---|
| 28 | `effectifs-et-frequences` — Enquêter et compter : effectifs et fréquences | Cinquième | `donnees-et-hasard` | `etendue-d-une-serie` |
| 29 | `moyenne-d-une-serie` — La moyenne d’une série | Cinquième | `donnees-et-hasard` | `etendue-d-une-serie` |
| 30 | `lire-un-graphique-cartesien` — Lire et interpréter un graphique | Cinquième | `grandeurs-en-fonction` | `etendue-d-une-serie` |
| 31 | `diagramme-circulaire` — Lire et construire un diagramme circulaire | Quatrième | `diagrammes-mediane-et-probabilites` | `etendue-d-une-serie` |
| 32 | `mediane-d-une-serie` — La médiane d’une série | Quatrième | `diagrammes-mediane-et-probabilites` | `etendue-d-une-serie` |
| 33 | `lire-et-representer-des-donnees` — Lire, critiquer et construire un diagramme | Cinquième | `donnees-et-hasard` | `histogramme` |
| 34 | `vocabulaire-des-probabilites` — Expérience aléatoire, issues, événements | Quatrième | `diagrammes-mediane-et-probabilites` | `probabilite-une-epreuve` |
| 35 | `calculer-une-probabilite` — Calculer une probabilité | Quatrième | `diagrammes-mediane-et-probabilites` | `probabilite-une-epreuve` |
| 36 | `evenement-contraire` — L’événement contraire | Quatrième | `diagrammes-mediane-et-probabilites` | `probabilite-deux-epreuves` |

### Unité 10 — Programmer : blocs, boucles et scripts (2)

| # | leçon | classe | unité | déclenchée par |
|---:|---|---|---|---|
| 37 | `blocs-personnalises-et-boucles` — Blocs personnalisés et boucle « répéter jusqu’à » | Quatrième | `programmer-des-lutins` | `programmer-des-blocs-personnalises` |
| 38 | `variables-dans-un-script` — Une variable dans un programme | Quatrième | `programmer-des-lutins` | `boucles-et-conditions` |

### Unité 11 — Rotations et homothéties (5)

| # | leçon | classe | unité | déclenchée par |
|---:|---|---|---|---|
| 39 | `mesurer-et-construire-un-angle` — Mesurer et construire un angle au rapporteur | Sixième | `les-angles-et-la-bissectrice` | `rotation` |
| 40 | `translater-une-figure` — Faire glisser une figure : la translation | Quatrième | `translations-et-frises` | `rotation` |
| 41 | `ce-que-conserve-une-translation` — Ce qu’une translation conserve | Quatrième | `translations-et-frises` | `rotation` |
| 42 | `effet-d-un-agrandissement` — Aires et volumes d’un agrandissement | Quatrième | `agrandissements-thales-et-cosinus` | `homothetie` |
| 43 | `frises-et-pavages` — Translations dans les frises et les pavages | Quatrième | `translations-et-frises` | `frises-pavages-rosaces` |

### Unité 12 — Vitesses, débits et volumes (5)

| # | leçon | classe | unité | déclenchée par |
|---:|---|---|---|---|
| 44 | `volume-du-pave-et-du-prisme` — Volume du cube, du pavé et du prisme droit | Cinquième | `solides-et-volumes` | `volume-boule-et-assemblages` |
| 45 | `disque-et-cylindre` — Aire du disque et volume du cylindre | Cinquième | `solides-et-volumes` | `volume-boule-et-assemblages` |
| 46 | `volume-pyramide-et-cone` — Volume d’une pyramide et d’un cône | Quatrième | `pyramides-cones-et-reperage` | `volume-boule-et-assemblages` |
| 47 | `vitesses-et-debits` — Vitesse, débit, énergie : des grandeurs composées | Quatrième | `proportionnalite-et-grandeurs-composees` | `grandeurs-composees` |
| 48 | `changer-d-unite-de-vitesse-ou-de-debit` — Changer d’unité : km/h, m/s, L/min | Quatrième | `proportionnalite-et-grandeurs-composees` | `conversions-grandeurs-composees` |

### Unité 13 — Représenter l’espace (1)

| # | leçon | classe | unité | déclenchée par |
|---:|---|---|---|---|
| 49 | `patrons-de-pyramides-et-de-cones` — Pyramides et cônes : perspective et patron | Quatrième | `pyramides-cones-et-reperage` | `representations-des-solides` |

## Phase B — depuis les leçons de Troisième (103)

| # | leçon | classe | unité | déclenchée par |
|---:|---|---|---|---|
| 50 | `poser-une-division-euclidienne` — La division euclidienne | Sixième | `division-euclidienne-et-division-decimale` | `decomposer-en-facteurs-premiers` |
| 51 | `multiples-diviseurs-division-euclidienne` — Multiple, diviseur, divisible : trois façons de dire la même chose | Cinquième | `operations-et-divisibilite` | `decomposer-en-facteurs-premiers` |
| 52 | `criteres-par-3-et-9-et-diviseurs` — Les critères par 3 et par 9, et la liste des diviseurs | Cinquième | `operations-et-divisibilite` | `decomposer-en-facteurs-premiers` |
| 53 | `liste-des-nombres-premiers` — Les nombres premiers jusqu’à 100 | Quatrième | `nombres-premiers-et-divisibilite` | `decomposer-en-facteurs-premiers` |
| 54 | `fractions-decimales-et-ecriture-a-virgule` — Dixièmes, centièmes, millièmes : la virgule | Sixième | `nombres-entiers-et-decimaux` | `oppose-d-une-expression` |
| 55 | `multiplier-par-10-ou-par-0-1` — Multiplier par 10, 100, 1 000 et par 0,1, 0,01, 0,001 | Sixième | `additionner-et-multiplier-des-decimaux` | `oppose-d-une-expression` |
| 56 | `lire-et-ecrire-les-grands-nombres` — Les grands nombres, jusqu’aux milliards | Sixième | `nombres-entiers-et-decimaux` | `oppose-d-une-expression` |
| 57 | `placer-et-comparer-des-decimaux` — Placer et comparer des nombres décimaux | Sixième | `nombres-entiers-et-decimaux` | `oppose-d-une-expression` |
| 58 | `encadrer-et-arrondir-un-decimal` — Encadrer et arrondir un nombre décimal | Sixième | `nombres-entiers-et-decimaux` | `oppose-d-une-expression` |
| 59 | `multiplier-deux-decimaux` — Multiplier deux nombres décimaux | Sixième | `additionner-et-multiplier-des-decimaux` | `oppose-d-une-expression` |
| 60 | `comparer-et-mesurer-des-aires` — Comparer et mesurer des aires | Sixième | `perimetres-et-aires` | `oppose-d-une-expression` |
| 61 | `aire-du-rectangle-et-du-carre` — L’aire du rectangle et du carré | Sixième | `perimetres-et-aires` | `oppose-d-une-expression` |
| 62 | `priorites-operatoires` — Qui calcule en premier ? Les priorités opératoires | Cinquième | `operations-et-divisibilite` | `oppose-d-une-expression` |
| 63 | `distributivite-pour-calculer-vite` — La distributivité pour calculer vite | Cinquième | `operations-et-divisibilite` | `oppose-d-une-expression` |
| 64 | `carre-et-cube-d-un-nombre` — Carré et cube d’un nombre | Cinquième | `puissances-et-calcul-litteral` | `oppose-d-une-expression` |
| 65 | `developper-et-factoriser-avec-k` — Développer et factoriser avec k(a + b) | Cinquième | `puissances-et-calcul-litteral` | `oppose-d-une-expression` |
| 66 | `reduire-une-expression-litterale` — Réduire une expression littérale | Cinquième | `puissances-et-calcul-litteral` | `oppose-d-une-expression` |
| 67 | `additionner-et-soustraire-des-decimaux` — Additionner et soustraire des décimaux | Sixième | `additionner-et-multiplier-des-decimaux` | `prouver-avec-le-calcul-litteral` |
| 68 | `problemes-de-multiplication-et-priorites` — Problèmes de multiplication et calculs enchaînés | Sixième | `additionner-et-multiplier-des-decimaux` | `prouver-avec-le-calcul-litteral` |
| 69 | `motifs-qui-grandissent` — Des motifs qui grandissent | Sixième | `schemas-en-barres-et-motifs` | `prouver-avec-le-calcul-litteral` |
| 70 | `additionner-des-fractions` — Additionner et soustraire des fractions | Cinquième | `fractions-ecrire-comparer-additionner` | `prouver-avec-le-calcul-litteral` |
| 71 | `motifs-et-formules` — Des motifs qui grandissent : écrire une formule | Cinquième | `puissances-et-calcul-litteral` | `prouver-avec-le-calcul-litteral` |
| 72 | `conjecturer-puis-demontrer` — Conjecturer, puis démontrer avec des lettres | Cinquième | `puissances-et-calcul-litteral` | `prouver-avec-le-calcul-litteral` |
| 73 | `poser-une-division-decimale` — Diviser un décimal par un entier | Sixième | `division-euclidienne-et-division-decimale` | `triangles-semblables` |
| 74 | `problemes-de-division-euclidienne` — Problèmes de partage et de paquets | Sixième | `division-euclidienne-et-division-decimale` | `triangles-semblables` |
| 75 | `reconnaitre-une-situation-de-proportionnalite` — Reconnaître une situation de proportionnalité | Sixième | `proportionnalite-et-echelles` | `triangles-semblables` |
| 76 | `resoudre-un-probleme-de-proportionnalite` — Résoudre un problème de proportionnalité | Sixième | `proportionnalite-et-echelles` | `triangles-semblables` |
| 77 | `distance-et-milieu-d-un-segment` — Distance entre deux points et milieu d’un segment | Sixième | `droites-distances-et-cercles` | `triangles-semblables` |
| 78 | `tracer-des-perpendiculaires-et-des-paralleles` — Angles droits, perpendiculaires et parallèles | Sixième | `droites-distances-et-cercles` | `triangles-semblables` |
| 79 | `mediatrice-d-un-segment` — La médiatrice d’un segment | Sixième | `mediatrice-et-triangles` | `triangles-semblables` |
| 80 | `nommer-et-classer-les-angles` — Nommer et classer les angles | Sixième | `les-angles-et-la-bissectrice` | `triangles-semblables` |
| 81 | `bissectrice-d-un-angle` — La bissectrice d’un angle | Sixième | `les-angles-et-la-bissectrice` | `triangles-semblables` |
| 82 | `construire-un-triangle-de-mesures-donnees` — Construire un triangle | Sixième | `mediatrice-et-triangles` | `triangles-semblables` |
| 83 | `angles-d-un-triangle-et-angle-plat` — La somme des angles d’un triangle | Sixième | `mediatrice-et-triangles` | `triangles-semblables` |
| 84 | `symetrique-d-un-point` — Le symétrique d’un point | Sixième | `symetrie-par-rapport-a-une-droite` | `triangles-semblables` |
| 85 | `diviser-par-un-decimal` — Diviser par un nombre décimal | Cinquième | `operations-et-divisibilite` | `triangles-semblables` |
| 86 | `proportionnel-ou-pas` — Proportionnel ou pas ? | Cinquième | `proportionnalite-et-pourcentages` | `triangles-semblables` |
| 87 | `coefficient-de-proportionnalite` — Le coefficient : prix unitaire et échelle | Cinquième | `proportionnalite-et-pourcentages` | `triangles-semblables` |
| 88 | `nommer-et-mesurer-des-angles` — Angles voisins, angles opposés : nommer les angles d’une figure | Cinquième | `demi-tour-et-angles` | `triangles-semblables` |
| 89 | `somme-des-angles-d-un-triangle` — Pourquoi 180° ? La somme des angles d’un triangle | Cinquième | `triangles-et-droites-remarquables` | `triangles-semblables` |
| 90 | `construire-un-triangle-avec-peu-de-donnees` — Construire un triangle avec peu de données | Cinquième | `triangles-et-droites-remarquables` | `triangles-semblables` |
| 91 | `construire-un-triangle` — Construire un triangle à partir de trois mesures | Quatrième | `triangles-egaux-et-constructions` | `triangles-semblables` |
| 92 | `decouvrir-les-nombres-relatifs` — Au-dessous de zéro : les nombres relatifs | Cinquième | `nombres-relatifs-et-sommes` | `thales-configuration-papillon` |
| 93 | `additionner-des-relatifs` — Additionner des nombres relatifs | Cinquième | `nombres-relatifs-et-sommes` | `thales-configuration-papillon` |
| 94 | `produit-de-relatifs` — Multiplier des nombres relatifs | Quatrième | `relatifs-et-fractions` | `thales-configuration-papillon` |
| 95 | `reciproque-de-thales` — Prouver que deux droites sont parallèles | Troisième | `thales-et-triangles-semblables` | `reciproque-de-thales` |
| 96 | `ranger-des-fractions-et-des-nombres-mixtes` — Comparer et ranger des fractions | Sixième | `fractions-et-pourcentages` | `calculer-avec-des-fractions` |
| 97 | `fraction-et-division` — Une fraction, c’est une division | Sixième | `fractions-et-quotients` | `calculer-avec-des-fractions` |
| 98 | `additionner-et-soustraire-des-fractions-simples` — Additionner et soustraire des fractions | Sixième | `fractions-et-pourcentages` | `calculer-avec-des-fractions` |
| 99 | `ecrire-des-fractions-egales` — Des fractions égales | Sixième | `fractions-et-pourcentages` | `calculer-avec-des-fractions` |
| 100 | `prendre-une-fraction-d-un-nombre` — Prendre une fraction d’un nombre | Sixième | `fractions-et-pourcentages` | `calculer-avec-des-fractions` |
| 101 | `placer-des-fractions-sur-une-demi-droite` — Graduer et placer des fractions | Sixième | `fractions-et-quotients` | `calculer-avec-des-fractions` |
| 102 | `comparer-des-fractions` — Comparer des fractions | Cinquième | `fractions-ecrire-comparer-additionner` | `calculer-avec-des-fractions` |
| 103 | `problemes-de-fractions-en-barres` — Des problèmes de parts avec des barres | Cinquième | `fractions-ecrire-comparer-additionner` | `calculer-avec-des-fractions` |
| 104 | `completer-une-multiplication-a-trou` — Le nombre qui manque : b × … = a | Sixième | `fractions-et-quotients` | `mettre-un-probleme-en-equation` |
| 105 | `schematiser-un-probleme-en-barres` — Représenter un problème par des barres | Sixième | `schemas-en-barres-et-motifs` | `mettre-un-probleme-en-equation` |
| 106 | `soustraire-des-relatifs` — Soustraire un nombre relatif | Cinquième | `nombres-relatifs-et-sommes` | `mettre-un-probleme-en-equation` |
| 107 | `ecritures-d-une-fraction` — Un nombre, plusieurs écritures | Cinquième | `fractions-ecrire-comparer-additionner` | `mettre-un-probleme-en-equation` |
| 108 | `tester-une-egalite` — Vraie ou fausse ? Tester une égalité | Cinquième | `premieres-equations` | `mettre-un-probleme-en-equation` |
| 109 | `nombre-cache-et-lettre-inconnue` — Le nombre caché : mettre en équation | Cinquième | `premieres-equations` | `mettre-un-probleme-en-equation` |
| 110 | `resoudre-par-operation-inverse` — Résoudre x + b = c et ax = c | Cinquième | `premieres-equations` | `mettre-un-probleme-en-equation` |
| 111 | `carres-parfaits-et-racine-carree` — La racine carrée d’un nombre | Quatrième | `racine-carree-et-pythagore` | `equation-x-carre-egal-a` |
| 112 | `en-fonction-de` — Une grandeur en fonction d’une autre | Cinquième | `grandeurs-en-fonction` | `notion-de-fonction` |
| 113 | `de-la-formule-au-tableau` — D’une formule à un tableau de valeurs | Cinquième | `grandeurs-en-fonction` | `notion-de-fonction` |
| 114 | `lire-et-construire-des-diagrammes` — Lire un tableau, un diagramme, une courbe | Sixième | `donnees-tableaux-et-hasard` | `lire-une-fonction` |
| 115 | `recueillir-des-donnees-dans-un-tableau` — Enquêter et ranger des données dans un tableau | Sixième | `donnees-tableaux-et-hasard` | `lire-une-fonction` |
| 116 | `tableau-de-proportionnalite` — Le tableau de proportionnalité | Sixième | `proportionnalite-et-echelles` | `lire-une-fonction` |
| 117 | `reperer-et-placer-des-points` — Se repérer dans le plan et placer des points | Cinquième | `grandeurs-en-fonction` | `lire-une-fonction` |
| 118 | `perimetre-du-disque` — Le périmètre d’un disque et le nombre π | Sixième | `perimetres-et-aires` | `fonction-lineaire` |
| 119 | `lire-et-appliquer-un-pourcentage` — Les pourcentages | Sixième | `fractions-et-pourcentages` | `pourcentage-d-evolution` |
| 120 | `echelle-des-probabilites` — Du certain à l’impossible : l’échelle des probabilités | Sixième | `donnees-tableaux-et-hasard` | `probabilite-une-epreuve` |
| 121 | `calculer-une-probabilite-simple` — Calculer une probabilité | Sixième | `donnees-tableaux-et-hasard` | `probabilite-une-epreuve` |
| 122 | `experiences-aleatoires-et-evenements` — Le hasard : expériences, issues, évènements | Cinquième | `donnees-et-hasard` | `probabilite-une-epreuve` |
| 123 | `une-chance-sur-quatre` — Une chance sur quatre : attribuer une probabilité | Cinquième | `donnees-et-hasard` | `probabilite-une-epreuve` |
| 124 | `instructions-et-sequences` — Instructions et séquences | Sixième | `instructions-sequences-et-chemins` | `programmer-des-blocs-personnalises` |
| 125 | `repeter-une-sequence` — Répéter une séquence d’instructions | Sixième | `instructions-sequences-et-chemins` | `programmer-des-blocs-personnalises` |
| 126 | `sequencer-des-instructions` — Des instructions dans le bon ordre | Cinquième | `programmer-sequences-et-boucles` | `programmer-des-blocs-personnalises` |
| 127 | `boucle-repeter-et-parametres` — Répéter n fois : la boucle | Cinquième | `programmer-sequences-et-boucles` | `programmer-des-blocs-personnalises` |
| 128 | `conditions-si-alors` — Si … alors : un script qui décide | Quatrième | `programmer-des-lutins` | `programmer-des-blocs-personnalises` |
| 129 | `ordonner-des-blocs` — Ordonner des blocs pour tracer une figure | Quatrième | `programmer-des-lutins` | `programmer-des-blocs-personnalises` |
| 130 | `programmer-des-blocs-personnalises` — Découper un programme en blocs | Troisième | `programmer-avec-des-blocs` | `programmer-des-blocs-personnalises` |
| 131 | `boucles-et-conditions` — Boucles « jusqu’à » et conditions | Troisième | `programmer-avec-des-blocs` | `boucles-et-conditions` |
| 132 | `lutins-et-evenements` — Déclencher un script par un événement | Quatrième | `programmer-des-lutins` | `scripts-en-parallele` |
| 133 | `scripts-en-parallele` — Faire interagir des lutins | Troisième | `programmer-avec-des-blocs` | `scripts-en-parallele` |
| 134 | `trouver-les-axes-de-symetrie` — Les axes de symétrie d’une figure | Sixième | `symetrie-par-rapport-a-une-droite` | `rotation` |
| 135 | `cercle-et-disque` — Le cercle et le disque, des points à la même distance | Sixième | `droites-distances-et-cercles` | `rotation` |
| 136 | `construire-le-symetrique-d-une-figure` — Construire le symétrique d’une figure | Sixième | `symetrie-par-rapport-a-une-droite` | `rotation` |
| 137 | `rotation` — Faire tourner une figure : la rotation | Troisième | `rotations-et-homotheties` | `rotation` |
| 138 | `homothetie` — Agrandir depuis un point : l’homothétie | Troisième | `rotations-et-homotheties` | `homothetie` |
| 139 | `effet-d-une-homothetie` — Longueurs, aires et volumes après une homothétie | Troisième | `rotations-et-homotheties` | `effet-d-une-homothetie` |
| 140 | `frises-pavages-rosaces` — Frises, pavages et rosaces | Troisième | `rotations-et-homotheties` | `frises-pavages-rosaces` |
| 141 | `demontrer-en-geometrie` — Rédiger une démonstration en géométrie | Troisième | `rotations-et-homotheties` | `demontrer-en-geometrie` |
| 142 | `volume-en-centimetres-cubes` — Le volume en centimètres cubes | Sixième | `solides-cubes-et-volumes` | `volume-boule-et-assemblages` |
| 143 | `litres-et-centimetres-cubes` — Litres et centimètres cubes | Cinquième | `solides-et-volumes` | `volume-boule-et-assemblages` |
| 144 | `hauteurs-et-aire-d-un-triangle` — Hauteurs et aire d’un triangle | Cinquième | `triangles-et-droites-remarquables` | `volume-boule-et-assemblages` |
| 145 | `aire-du-parallelogramme` — Aire du parallélogramme et de figures complexes | Cinquième | `parallelogrammes-et-aires` | `volume-boule-et-assemblages` |
| 146 | `se-reperer-sur-une-sphere` — Se repérer sur une sphère : latitude et longitude | Troisième | `representer-l-espace` | `se-reperer-sur-une-sphere` |
| 147 | `reconnaitre-les-solides` — Reconnaître les solides | Sixième | `solides-cubes-et-volumes` | `representations-des-solides` |
| 148 | `vues-d-un-assemblage-de-cubes` — Un assemblage de cubes vu de face, de dessus, de côté | Sixième | `solides-cubes-et-volumes` | `representations-des-solides` |
| 149 | `vues-d-empilements-de-cubes` — Vues d’un empilement de cubes | Cinquième | `solides-et-volumes` | `representations-des-solides` |
| 150 | `perspective-cavaliere` — La perspective cavalière | Cinquième | `solides-et-volumes` | `representations-des-solides` |
| 151 | `representations-des-solides` — Patrons, perspective et vues d’un solide | Troisième | `representer-l-espace` | `representations-des-solides` |
| 152 | `sections-planes` — Couper un solide : les sections planes | Troisième | `representer-l-espace` | `sections-planes` |

## Phase C — depuis les leçons de Quatrième (16)

| # | leçon | classe | unité | déclenchée par |
|---:|---|---|---|---|
| 153 | `quotient-de-relatifs` — Diviser des nombres relatifs | Quatrième | `relatifs-et-fractions` | `quotient-de-relatifs` |
| 154 | `comparer-des-nombres-relatifs` — Comparer et ranger des nombres relatifs | Cinquième | `nombres-relatifs-et-sommes` | `comparer-et-additionner-des-fractions` |
| 155 | `multiplier-des-fractions` — Multiplier des fractions | Quatrième | `relatifs-et-fractions` | `multiplier-des-fractions` |
| 156 | `inverse-et-division` — Diviser par une fraction : l’inverse | Quatrième | `relatifs-et-fractions` | `inverse-et-division` |
| 157 | `fractions-en-probleme` — Fractions de fractions : des problèmes de partage | Quatrième | `relatifs-et-fractions` | `fractions-en-probleme` |
| 158 | `encadrer-une-racine-carree` — Encadrer et approcher une racine carrée | Quatrième | `racine-carree-et-pythagore` | `encadrer-une-racine-carree` |
| 159 | `reciproque-de-pythagore` — Prouver qu’un triangle est rectangle | Quatrième | `racine-carree-et-pythagore` | `reciproque-de-pythagore` |
| 160 | `developper-avec-la-distributivite` — Développer avec la distributivité | Quatrième | `calcul-litteral-et-equations` | `developper-avec-la-distributivite` |
| 161 | `factoriser-avec-la-distributivite` — Factoriser une somme | Quatrième | `calcul-litteral-et-equations` | `factoriser-avec-la-distributivite` |
| 162 | `protocole-de-construction` — Écrire un programme de construction | Quatrième | `triangles-egaux-et-constructions` | `protocole-de-construction` |
| 163 | `ordres-de-grandeur` — Ordres de grandeur : de l’atome à la Lune | Quatrième | `puissances-et-ordres-de-grandeur` | `ordres-de-grandeur` |
| 164 | `parallelisme-par-thales` — Démontrer que deux droites sont parallèles | Quatrième | `agrandissements-thales-et-cosinus` | `parallelisme-par-thales` |
| 165 | `angle-avec-le-cosinus` — Calculer un angle avec le cosinus | Quatrième | `agrandissements-thales-et-cosinus` | `angle-avec-le-cosinus` |
| 166 | `definir-le-parallelogramme` — Le parallélogramme : des côtés opposés parallèles | Cinquième | `parallelogrammes-et-aires` | `translation-et-parallelogramme` |
| 167 | `proprietes-du-parallelogramme` — Diagonales et côtés : les propriétés du parallélogramme | Cinquième | `parallelogrammes-et-aires` | `translation-et-parallelogramme` |
| 168 | `translation-et-parallelogramme` — Translation et parallélogramme | Quatrième | `translations-et-frises` | `translation-et-parallelogramme` |

## Phase D — depuis les leçons de Cinquième (22)

| # | leçon | classe | unité | déclenchée par |
|---:|---|---|---|---|
| 169 | `ce-que-conserve-le-demi-tour` — Ce que conserve le demi-tour | Cinquième | `demi-tour-et-angles` | `ce-que-conserve-le-demi-tour` |
| 170 | `prouver-que-deux-droites-sont-paralleles` — Prouver que deux droites sont parallèles | Cinquième | `demi-tour-et-angles` | `prouver-que-deux-droites-sont-paralleles` |
| 171 | `multiplier-une-fraction-par-un-entier` — Fraction fois entier, et problèmes de fractions | Sixième | `fractions-et-pourcentages` | `problemes-de-fractions-en-barres` |
| 172 | `angles-des-triangles-particuliers` — Les angles des triangles particuliers | Sixième | `mediatrice-et-triangles` | `somme-des-angles-d-un-triangle` |
| 173 | `mediatrices-concourantes-d-un-triangle` — Le cercle qui passe par les trois sommets | Sixième | `mediatrice-et-triangles` | `cercle-circonscrit-a-un-triangle` |
| 174 | `cercle-circonscrit-a-un-triangle` — Le cercle qui passe par les trois sommets | Cinquième | `triangles-et-droites-remarquables` | `cercle-circonscrit-a-un-triangle` |
| 175 | `medianes-et-aires-egales` — Les médianes partagent en aires égales | Cinquième | `triangles-et-droites-remarquables` | `medianes-et-aires-egales` |
| 176 | `comparer-frequence-et-probabilite` — Le hasard à l’épreuve : répéter une expérience | Sixième | `donnees-tableaux-et-hasard` | `repeter-une-experience-aleatoire` |
| 177 | `repeter-une-experience-aleatoire` — Lancer vingt fois : fréquences et hasard | Cinquième | `donnees-et-hasard` | `repeter-une-experience-aleatoire` |
| 178 | `enchainer-additions-et-soustractions-de-relatifs` — Des suites d’additions et de soustractions | Cinquième | `nombres-relatifs-et-sommes` | `enchainer-additions-et-soustractions-de-relatifs` |
| 179 | `quadrilateres-particuliers` — Rectangle, carré, losange | Sixième | `symetrie-par-rapport-a-une-droite` | `rectangle-losange-carre` |
| 180 | `rectangle-losange-carre` — Rectangle, losange, carré : des parallélogrammes particuliers | Cinquième | `parallelogrammes-et-aires` | `rectangle-losange-carre` |
| 181 | `utiliser-une-echelle-graphique` — Lire un plan avec une échelle graphique | Sixième | `proportionnalite-et-echelles` | `convertir-des-aires-sur-une-carte` |
| 182 | `convertir-des-longueurs` — Les unités de longueur | Sixième | `perimetres-et-aires` | `convertir-des-aires-sur-une-carte` |
| 183 | `convertir-des-aires` — Convertir des aires | Sixième | `perimetres-et-aires` | `convertir-des-aires-sur-une-carte` |
| 184 | `convertir-des-aires-sur-une-carte` — Unités d’aire et cartes à l’échelle | Cinquième | `parallelogrammes-et-aires` | `convertir-des-aires-sur-une-carte` |
| 185 | `vitesse-moyenne-et-durees` — Vitesse moyenne et durées | Cinquième | `proportionnalite-et-pourcentages` | `vitesse-moyenne-et-durees` |
| 186 | `problemes-et-equations-simples` — Résoudre un problème avec une équation | Cinquième | `premieres-equations` | `problemes-et-equations-simples` |
| 187 | `reconnaitre-la-proportionnalite-sur-un-graphique` — Proportionnalité et graphique | Cinquième | `grandeurs-en-fonction` | `reconnaitre-la-proportionnalite-sur-un-graphique` |
| 188 | `patrons-de-solides-droits` — Patrons du pavé, du prisme et du cylindre | Cinquième | `solides-et-volumes` | `patrons-de-solides-droits` |
| 189 | `entrees-et-sorties-d-un-programme` — Entrées et sorties d’un programme | Cinquième | `programmer-sequences-et-boucles` | `entrees-et-sorties-d-un-programme` |
| 190 | `formules-en-blocs` — Une formule en blocs | Cinquième | `programmer-sequences-et-boucles` | `formules-en-blocs` |

## Phase E — depuis les leçons de Sixième (10)

| # | leçon | classe | unité | déclenchée par |
|---:|---|---|---|---|
| 191 | `angles-opposes-adjacents-supplementaires` — Angles adjacents, opposés par le sommet, supplémentaires | Sixième | `les-angles-et-la-bissectrice` | `angles-opposes-adjacents-supplementaires` |
| 192 | `perimetre-de-figures-composees` — Périmètres de figures composées | Sixième | `perimetres-et-aires` | `perimetre-de-figures-composees` |
| 193 | `problemes-de-mediatrice` — Trouver un point à égale distance | Sixième | `mediatrice-et-triangles` | `problemes-de-mediatrice` |
| 194 | `filtrer-les-donnees-d-un-tableau` — Choisir en filtrant un tableau | Sixième | `donnees-tableaux-et-hasard` | `filtrer-les-donnees-d-un-tableau` |
| 195 | `calculer-un-horaire-ou-une-duree` — Calculer un horaire ou une durée | Sixième | `horaires-et-durees` | `calculer-un-horaire-ou-une-duree` |
| 196 | `convertir-des-durees` — Convertir des durées | Sixième | `horaires-et-durees` | `convertir-des-durees` |
| 197 | `trajets-a-vitesse-constante` — Voyager à vitesse constante | Sixième | `horaires-et-durees` | `trajets-a-vitesse-constante` |
| 198 | `trouver-des-nombres-inconnus` — Plusieurs nombres inconnus | Sixième | `schemas-en-barres-et-motifs` | `trouver-des-nombres-inconnus` |
| 199 | `patron-et-perspective-du-pave` — Patron et perspective d’un pavé droit | Sixième | `solides-cubes-et-volumes` | `patron-et-perspective-du-pave` |
| 200 | `programmer-un-chemin` — Programmer un chemin | Sixième | `instructions-sequences-et-chemins` | `programmer-un-chemin` |

## Renvois en avant dans une même classe (0)

La leçon de gauche suppose un item que le catalogue n’enseigne que PLUS LOIN : elle le rappelle elle-même, sans le construire.

| leçon | suppose | enseigné plus loin dans |
|---|---|---|

