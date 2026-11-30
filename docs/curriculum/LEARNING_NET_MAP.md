# Carte du réseau des compétences — collège (6e–3e)

> **Généré** par `scripts/generate-learning-net-map.mjs` — ne pas éditer à la main.
> Contrat et règles : [`docs/architecture/LEARNING_NET.md`](../architecture/LEARNING_NET.md).
> Données : `packages/core/curriculum/fr/net/`.

**340** items du programme officiel · **20** séquences · **23** fils conceptuels · **598** liens (33 consolidates, 480 requires, 85 extends) · **7** leçons publiées · **283** leçons prévues (55 unités).

Légende des liens : `requires` (requiert) — prérequis, lien de révision ; `extends` (prolonge) — même notion plus loin dans la spirale, la leçon n’enseigne QUE la valeur ajoutée ; `consolidates` (consolide) — le programme répète l’item, la leçon le rappelle sans le reconstruire.

## 1. Les fils conceptuels (la spirale, classe par classe)

### Divisibilité, nombres premiers — `divisibilite`

```mermaid
flowchart LR
  subgraph g_6e["Sixième"]
    direction TB
    n_6e_m1_r26["6e.m1.r26<br/>Les notions de diviseur et de multiple et les t…"]
  end
  subgraph g_5e["Cinquième"]
    direction TB
    n_5e_m1_r08["5e.m1.r08<br/>Utiliser les notions de multiples et diviseurs."]
    n_5e_m1_r09["5e.m1.r09<br/>Connaitre les critères de divisibilité par 3 et…"]
    n_5e_m1_r10["5e.m1.r10<br/>Mobiliser un algorithme dans le cadre du calcul…"]
  end
  subgraph g_4e["Quatrième"]
    direction TB
    n_4e_m1_r06["4e.m1.r06<br/>Il décompose un nombre entier en produit de fac…"]
    n_4e_m1_r07["4e.m1.r07<br/>Il utilise les nombres premiers inférieurs à 10…"]
    n_4e_m1_r08["4e.m1.r08<br/>Il modélise et résout des problèmes simples met…"]
    n_4e_m1_r29["4e.m1.r29<br/>Il détermine la liste des nombres premiers infé…"]
  end
  subgraph g_3e["Troisième"]
    direction TB
    n_3e_m1_r05["3e.m1.r05<br/>Il décompose un nombre entier en produit de fac…"]
    n_3e_m1_r06["3e.m1.r06<br/>Il simplifie une fraction pour la rendre irrédu…"]
    n_3e_m1_r07["3e.m1.r07<br/>Il modélise et résout des problèmes mettant en …"]
  end
  n_4e_m1_r06 ==>|prolonge| n_3e_m1_r05
  n_3e_m1_r05 --> n_3e_m1_r06
  n_4e_m1_r07 ==>|prolonge| n_3e_m1_r06
  n_3e_m1_r05 --> n_3e_m1_r07
  n_4e_m1_r08 ==>|prolonge| n_3e_m1_r07
  n_3e_m1_r07 --> n_3e_m1_r06
  n_4e_m1_r29 --> n_4e_m1_r06
  n_4e_m1_r06 --> n_4e_m1_r07
  n_4e_m1_r06 --> n_4e_m1_r08
  n_6e_m1_r26 ==>|prolonge| n_5e_m1_r08
  n_5e_m1_r08 --> n_5e_m1_r09
  n_5e_m1_r08 --> n_5e_m1_r10
  n_5e_m1_r08 --> n_4e_m1_r29
  n_5e_m1_r08 ==>|prolonge| n_4e_m1_r08
  n_5e_m1_r09 --> n_4e_m1_r06
```

Prérequis venus d’autres fils : `6e.m1.r21`, `6e.m5.r02`.

### Fractions, nombres rationnels — `fractions-rationnels`

```mermaid
flowchart LR
  subgraph g_6e["Sixième"]
    direction TB
    n_6e_m1_r23["6e.m1.r23<br/>L’élève sait reconnaître une fraction sur des r…"]
    n_6e_m1_r24["6e.m1.r24<br/>L’élève connaît des relations entre 1/4, 1/2, 3…"]
    n_6e_m1_r25["6e.m1.r25<br/>L’élève sait passer de manière automatique d’un…"]
    n_6e_m1_r27["6e.m1.r27<br/>L’élève sait calculer 2/3 de 12 œufs, 3/4 de 10…"]
    n_6e_m1_r28["6e.m1.r28<br/>Relier une fraction au résultat exact de la div…"]
    n_6e_m1_r29["6e.m1.r29<br/>Compléter des égalités à trous multiplicatives"]
    n_6e_m1_r30["6e.m1.r30<br/>Placer une fraction sur une demi-droite graduée…"]
    n_6e_m1_r31["6e.m1.r31<br/>Graduer un segment de longueur donnée"]
    n_6e_m1_r32["6e.m1.r32<br/>Savoir que la fraction a/b peut représenter un …"]
    n_6e_m1_r33["6e.m1.r33<br/>Utiliser une multiplication pour appliquer une …"]
    n_6e_m1_r34["6e.m1.r34<br/>Établir des égalités de fractions"]
    n_6e_m1_r35["6e.m1.r35<br/>Comparer et encadrer des fractions"]
    n_6e_m1_r36["6e.m1.r36<br/>Additionner et soustraire des fractions"]
    n_6e_m1_r37["6e.m1.r37<br/>Multiplier une fraction par un nombre entier"]
    n_6e_m1_r38["6e.m1.r38<br/>Résoudre des problèmes mettant en jeu des fract…"]
  end
  subgraph g_5e["Cinquième"]
    direction TB
    n_5e_m1_r21["5e.m1.r21<br/>Comparer des fractions."]
    n_5e_m1_r22["5e.m1.r22<br/>Additionner et soustraire des fractions de déno…"]
    n_5e_m1_r23["5e.m1.r23<br/>Résoudre des problèmes avec des additions et so…"]
    n_5e_m1_r25["5e.m1.r25<br/>Entretenir l’écriture décimale des fractions si…"]
    n_5e_m1_r26["5e.m1.r26<br/>Faire vivre la notion de nombre quotient en com…"]
    n_5e_m1_r27["5e.m1.r27<br/>Écrire une fraction sous la forme d’une somme d…"]
    n_5e_m1_r28["5e.m1.r28<br/>Prendre une fraction simple d’un nombre : le [……"]
    n_5e_m1_r29["5e.m1.r29<br/>Écrire un même nombre sous de multiples formes,…"]
  end
  subgraph g_4e["Quatrième"]
    direction TB
    n_4e_m1_r01["4e.m1.r01<br/>Il calcule avec les nombres rationnels : additi…"]
    n_4e_m1_r20["4e.m1.r20<br/>Il effectue avec des nombres décimaux relatifs,…"]
    n_4e_m1_r21["4e.m1.r21<br/>Un nombre rationnel est défini comme quotient d…"]
    n_4e_m1_r22["4e.m1.r22<br/>Le quotient de deux nombres décimaux peut ne pa…"]
    n_4e_m1_r17["4e.m1.r17<br/>Il compare, range et encadre des nombres ration…"]
    n_4e_m1_r23["4e.m1.r23<br/>Il utilise l’inverse pour calculer."]
    n_4e_m1_r24["4e.m1.r24<br/>Une ou plusieurs démonstrations de calculs frac…"]
    n_4e_m1_r25["4e.m1.r25<br/>Il résout des problèmes avec des nombres ration…"]
  end
  subgraph g_3e["Troisième"]
    direction TB
    n_3e_m1_r01["3e.m1.r01<br/>Il calcule avec les nombres rationnels, notamme…"]
  end
  n_4e_m1_r01 -.->|consolide| n_3e_m1_r01
  n_4e_m1_r20 --> n_4e_m1_r21
  n_4e_m1_r21 --> n_4e_m1_r22
  n_4e_m1_r21 --> n_4e_m1_r17
  n_4e_m1_r20 --> n_4e_m1_r01
  n_4e_m1_r01 --> n_4e_m1_r23
  n_4e_m1_r01 --> n_4e_m1_r24
  n_4e_m1_r01 --> n_4e_m1_r25
  n_4e_m1_r23 --> n_4e_m1_r25
  n_6e_m1_r23 --> n_6e_m1_r28
  n_6e_m1_r28 --> n_6e_m1_r25
  n_6e_m1_r28 --> n_6e_m1_r29
  n_6e_m1_r28 --> n_6e_m1_r32
  n_6e_m1_r28 --> n_6e_m1_r30
  n_6e_m1_r31 --> n_6e_m1_r30
  n_6e_m1_r23 --> n_6e_m1_r31
  n_6e_m1_r27 ==>|prolonge| n_6e_m1_r33
  n_6e_m1_r28 --> n_6e_m1_r33
  n_6e_m1_r29 --> n_6e_m1_r33
  n_6e_m1_r30 --> n_6e_m1_r34
  n_6e_m1_r34 --> n_6e_m1_r35
  n_6e_m1_r30 --> n_6e_m1_r35
  n_6e_m1_r34 --> n_6e_m1_r24
  n_6e_m1_r24 --> n_6e_m1_r36
  n_6e_m1_r34 --> n_6e_m1_r36
  n_6e_m1_r33 ==>|prolonge| n_6e_m1_r37
  n_6e_m1_r36 --> n_6e_m1_r38
  n_6e_m1_r37 --> n_6e_m1_r38
  n_6e_m1_r35 ==>|prolonge| n_5e_m1_r21
  n_6e_m1_r34 --> n_5e_m1_r21
  n_6e_m1_r36 ==>|prolonge| n_5e_m1_r22
  n_5e_m1_r21 --> n_5e_m1_r22
  n_6e_m1_r38 ==>|prolonge| n_5e_m1_r23
  n_5e_m1_r22 --> n_5e_m1_r23
  n_6e_m1_r25 -.->|consolide| n_5e_m1_r25
  n_6e_m1_r28 -.->|consolide| n_5e_m1_r26
  n_6e_m1_r29 --> n_5e_m1_r26
  n_6e_m1_r27 -.->|consolide| n_5e_m1_r28
  n_5e_m1_r27 --> n_5e_m1_r29
  n_5e_m1_r21 ==>|prolonge| n_4e_m1_r17
  n_5e_m1_r22 ==>|prolonge| n_4e_m1_r01
  n_5e_m1_r28 --> n_4e_m1_r01
  n_6e_m1_r28 ==>|prolonge| n_4e_m1_r21
```

Prérequis venus d’autres fils : `3e.m1.r06`, `6e.m1.r19`, `6e.m1.r02`, `6e.m1.r09`, `6e.m1.r26`, `5e.m1.r08`, `5e.m1.r24`, `6e.m1.r08`, `5e.m1.r16`, `5e.m1.r15`.

### Puissances, notation scientifique — `puissances`

```mermaid
flowchart LR
  subgraph g_5e["Cinquième"]
    direction TB
    n_5e_m1_r30["5e.m1.r30<br/>Découvrir la notion de puissance d’un nombre et…"]
    n_5e_m1_r31["5e.m1.r31<br/>Connaitre les carrés des entiers de 0 à 12."]
    n_5e_m1_r32["5e.m1.r32<br/>Calculer la valeur numérique d’expressions cont…"]
  end
  subgraph g_4e["Quatrième"]
    direction TB
    n_4e_m1_r02["4e.m1.r02<br/>Il utilise les puissances de 10 d’exposants pos…"]
    n_4e_m1_r03["4e.m1.r03<br/>Il associe, dans le cas des nombres décimaux, é…"]
    n_4e_m1_r04["4e.m1.r04<br/>Il utilise les puissances d’exposants stricteme…"]
    n_4e_m1_r14["4e.m1.r14<br/>Il utilise les préfixes de nano à giga."]
    n_4e_m1_r16["4e.m1.r16<br/>Il utilise des puissances de 10 pour comparer d…"]
    n_4e_m1_r19["4e.m1.r19<br/>Il associe à des objets des ordres de grandeur …"]
    n_4e_m1_r28["4e.m1.r28<br/>Il utilise les ordres de grandeur pour vérifier…"]
  end
  subgraph g_3e["Troisième"]
    direction TB
    n_3e_m1_r02["3e.m1.r02<br/>Les puissances de base quelconque d’exposants n…"]
    n_3e_m1_r03["3e.m1.r03<br/>Il résout des problèmes avec des puissances, no…"]
  end
  n_4e_m1_r04 ==>|prolonge| n_3e_m1_r02
  n_4e_m1_r02 --> n_3e_m1_r02
  n_4e_m1_r03 -.->|consolide| n_3e_m1_r03
  n_3e_m1_r02 --> n_3e_m1_r03
  n_4e_m1_r04 --> n_4e_m1_r02
  n_4e_m1_r02 --> n_4e_m1_r14
  n_4e_m1_r02 --> n_4e_m1_r03
  n_4e_m1_r03 --> n_4e_m1_r16
  n_4e_m1_r16 --> n_4e_m1_r19
  n_4e_m1_r19 --> n_4e_m1_r28
  n_5e_m1_r30 --> n_5e_m1_r31
  n_5e_m1_r30 --> n_5e_m1_r32
  n_5e_m1_r30 ==>|prolonge| n_4e_m1_r04
```

Prérequis venus d’autres fils : `4e.m1.r20`, `6e.m1.r17`, `6e.m3.r15`, `5e.m1.r24`, `5e.m1.r04`, `5e.m1.r01`, `5e.m1.r02`.

### Racine carrée — `racine-carree`

```mermaid
flowchart LR
  subgraph g_4e["Quatrième"]
    direction TB
    n_4e_m1_r05["4e.m1.r05<br/>Il connaît la définition de la racine carrée d’…"]
    n_4e_m1_r15["4e.m1.r15<br/>Il utilise les carrés parfaits de 1 à 144."]
    n_4e_m1_r18["4e.m1.r18<br/>Il encadre la racine carrée d’un nombre positif…"]
    n_4e_m1_r26["4e.m1.r26<br/>Il utilise la calculatrice pour déterminer une …"]
    n_4e_m1_r27["4e.m1.r27<br/>Il utilise la racine carrée d’un nombre positif…"]
  end
  subgraph g_3e["Troisième"]
    direction TB
    n_3e_m1_r04["3e.m1.r04<br/>Il résout des problèmes mettant en jeu des raci…"]
  end
  n_4e_m1_r05 ==>|prolonge| n_3e_m1_r04
  n_4e_m1_r15 --> n_4e_m1_r05
  n_4e_m1_r05 --> n_4e_m1_r18
  n_4e_m1_r15 --> n_4e_m1_r18
  n_4e_m1_r05 --> n_4e_m1_r26
  n_4e_m1_r05 ==>|prolonge| n_4e_m1_r27
  n_4e_m1_r26 --> n_4e_m1_r27
```

Prérequis venus d’autres fils : `4e.m4.r05`, `5e.m1.r31`.

### Calcul littéral — `calcul-litteral`

```mermaid
flowchart LR
  subgraph g_6e["Sixième"]
    direction TB
    n_6e_m1_r43["6e.m1.r43<br/>Identifier la structure d’un motif évolutif en …"]
  end
  subgraph g_5e["Cinquième"]
    direction TB
    n_5e_m1_r01["5e.m1.r01<br/>Calculer la valeur d’une expression littérale p…"]
    n_5e_m1_r33["5e.m1.r33<br/>Identifier des régularités et poursuivre une su…"]
    n_5e_m1_r34["5e.m1.r34<br/>Produire des formules (double, triple, carré, s…"]
    n_5e_m1_r36["5e.m1.r36<br/>Déterminer si une expression littérale est une …"]
    n_5e_m1_r37["5e.m1.r37<br/>Exploiter les relations k(a + b) = ka + kb ou k…"]
    n_5e_m1_r38["5e.m1.r38<br/>Réduire une expression littérale de la forme ax…"]
    n_5e_m1_r39["5e.m1.r39<br/>Démontrer une propriété générale par le calcul …"]
    n_5e_m1_r40["5e.m1.r40<br/>Formuler des conjectures en s’appuyant sur un l…"]
  end
  subgraph g_4e["Quatrième"]
    direction TB
    n_4e_m1_r09["4e.m1.r09<br/>Il identifie la structure d’une expression litt…"]
    n_4e_m1_r10["4e.m1.r10<br/>Il utilise la propriété de distributivité simpl…"]
    n_4e_m1_r11["4e.m1.r11<br/>Il démontre l’équivalence de deux programmes de…"]
    n_4e_m1_r30["4e.m1.r30<br/>Le travail sur les formules est poursuivi, para…"]
  end
  subgraph g_3e["Troisième"]
    direction TB
    n_3e_m1_r08["3e.m1.r08<br/>Le travail sur les expressions littérales est c…"]
    n_3e_m1_r09["3e.m1.r09<br/>Il détermine l’opposé d’une expression littéral…"]
    n_3e_m1_r10["3e.m1.r10<br/>La double distributivité est abordée. Le lien e…"]
    n_3e_m1_r11["3e.m1.r11<br/>Il développe (par simple et double distributivi…"]
    n_3e_m1_r12["3e.m1.r12<br/>Il factorise une expression du type a² - b² et …"]
  end
  n_4e_m1_r11 -.->|consolide| n_3e_m1_r08
  n_3e_m1_r10 --> n_3e_m1_r08
  n_4e_m1_r10 --> n_3e_m1_r09
  n_4e_m1_r10 ==>|prolonge| n_3e_m1_r10
  n_4e_m1_r10 -.->|consolide| n_3e_m1_r11
  n_3e_m1_r10 --> n_3e_m1_r11
  n_3e_m1_r09 --> n_3e_m1_r11
  n_4e_m1_r09 --> n_3e_m1_r11
  n_3e_m1_r10 --> n_3e_m1_r12
  n_4e_m1_r09 --> n_4e_m1_r10
  n_4e_m1_r10 --> n_4e_m1_r11
  n_4e_m1_r09 --> n_4e_m1_r30
  n_5e_m1_r01 --> n_4e_m1_r30
  n_5e_m1_r34 --> n_5e_m1_r01
  n_6e_m1_r43 ==>|prolonge| n_5e_m1_r33
  n_5e_m1_r33 --> n_5e_m1_r34
  n_5e_m1_r36 --> n_5e_m1_r37
  n_5e_m1_r37 --> n_5e_m1_r38
  n_5e_m1_r34 --> n_5e_m1_r39
  n_5e_m1_r37 --> n_5e_m1_r39
  n_5e_m1_r01 --> n_5e_m1_r40
  n_5e_m1_r36 -.->|consolide| n_4e_m1_r09
  n_5e_m1_r37 -.->|consolide| n_4e_m1_r10
  n_5e_m1_r38 --> n_4e_m1_r10
  n_5e_m1_r39 --> n_4e_m1_r11
```

Prérequis venus d’autres fils : `6e.m1.r18`, `5e.m1.r04`, `5e.m1.r05`, `5e.m1.r06`, `5e.m1.r07`, `5e.m1.r30`, `5e.m1.r31`, `5e.m1.r10`, `5e.m1.r35`.

### Équations — `equations`

```mermaid
flowchart LR
  subgraph g_6e["Sixième"]
    direction TB
    n_6e_m1_r42["6e.m1.r42<br/>Utiliser des modèles pré-algébriques pour résou…"]
  end
  subgraph g_5e["Cinquième"]
    direction TB
    n_5e_m1_r35["5e.m1.r35<br/>Tester si une égalité entre expressions algébri…"]
    n_5e_m1_r41["5e.m1.r41<br/>Donner à la lettre le statut d’inconnue."]
    n_5e_m1_r42["5e.m1.r42<br/>Résoudre des équations du type ax = c ou x + b …"]
  end
  subgraph g_4e["Quatrième"]
    direction TB
    n_4e_m1_r12["4e.m1.r12<br/>Il introduit une lettre pour désigner une valeu…"]
    n_4e_m1_r13["4e.m1.r13<br/>Il résout algébriquement une équation du premie…"]
    n_4e_m1_r31["4e.m1.r31<br/>Il teste si un nombre est solution d’une équati…"]
  end
  subgraph g_3e["Troisième"]
    direction TB
    n_3e_m1_r13["3e.m1.r13<br/>Il résout algébriquement différents types d’équ…"]
    n_3e_m1_r14["3e.m1.r14<br/>Annulation d’un produit (démonstration possible…"]
    n_3e_m1_r15["3e.m1.r15<br/>Il résout algébriquement différents types d’équ…"]
  end
  n_4e_m1_r12 --> n_3e_m1_r13
  n_4e_m1_r13 -.->|consolide| n_3e_m1_r13
  n_3e_m1_r13 --> n_3e_m1_r14
  n_3e_m1_r14 --> n_3e_m1_r15
  n_4e_m1_r31 --> n_4e_m1_r13
  n_4e_m1_r13 --> n_4e_m1_r12
  n_6e_m1_r42 ==>|prolonge| n_5e_m1_r41
  n_5e_m1_r35 --> n_5e_m1_r41
  n_5e_m1_r41 --> n_5e_m1_r42
  n_5e_m1_r35 ==>|prolonge| n_4e_m1_r31
  n_5e_m1_r41 ==>|prolonge| n_4e_m1_r12
  n_5e_m1_r42 ==>|prolonge| n_4e_m1_r13
```

Prérequis venus d’autres fils : `3e.m1.r11`, `3e.m1.r12`, `4e.m1.r05`, `5e.m1.r01`, `4e.m1.r20`, `6e.m1.r14`, `6e.m1.r20`, `5e.m1.r38`, `5e.m1.r26`, `5e.m1.r17`.

### Nombres entiers et décimaux — `nombres-decimaux`

```mermaid
flowchart LR
  subgraph g_6e["Sixième"]
    direction TB
    n_6e_m1_r01["6e.m1.r01<br/>L’élève restitue de manière automatique les rés…"]
    n_6e_m1_r02["6e.m1.r02<br/>L’élève passe de manière automatique d’une écri…"]
    n_6e_m1_r04["6e.m1.r04<br/>Connaître et utiliser la valeur des chiffres se…"]
    n_6e_m1_r05["6e.m1.r05<br/>Connaître des grands nombres entiers"]
    n_6e_m1_r06["6e.m1.r06<br/>Reconnaître un nombre décimal"]
    n_6e_m1_r08["6e.m1.r08<br/>Associer et utiliser différentes écritures d’un…"]
    n_6e_m1_r09["6e.m1.r09<br/>Placer sur une demi-droite graduée un point don…"]
    n_6e_m1_r10["6e.m1.r10<br/>Comparer deux nombres décimaux"]
    n_6e_m1_r11["6e.m1.r11<br/>Donner la valeur arrondie à l’unité, au dixième…"]
    n_6e_m1_r12["6e.m1.r12<br/>Déterminer ou connaître la valeur arrondie de c…"]
    n_6e_m1_r13["6e.m1.r13<br/>Encadrer un nombre décimal par deux nombres déc…"]
  end
  n_6e_m1_r04 --> n_6e_m1_r05
  n_6e_m1_r04 --> n_6e_m1_r02
  n_6e_m1_r01 --> n_6e_m1_r02
  n_6e_m1_r02 --> n_6e_m1_r06
  n_6e_m1_r02 --> n_6e_m1_r09
  n_6e_m1_r04 --> n_6e_m1_r10
  n_6e_m1_r09 --> n_6e_m1_r10
  n_6e_m1_r10 --> n_6e_m1_r13
  n_6e_m1_r13 --> n_6e_m1_r11
  n_6e_m1_r11 ==>|prolonge| n_6e_m1_r12
  n_6e_m1_r02 --> n_6e_m1_r08
```

Prérequis venus d’autres fils : `6e.m1.r32`, `6e.m1.r21`, `6e.m1.r28`.

### Calcul sur les entiers et les décimaux — `calcul-entiers-decimaux`

```mermaid
flowchart LR
  subgraph g_6e["Sixième"]
    direction TB
    n_6e_m1_r03["6e.m1.r03<br/>L’élève applique de manière automatique la proc…"]
    n_6e_m1_r14["6e.m1.r14<br/>Additionner et soustraire des nombres décimaux"]
    n_6e_m1_r15["6e.m1.r15<br/>Multiplier un nombre entier ou un nombre décima…"]
    n_6e_m1_r16["6e.m1.r16<br/>Comprendre le sens de la multiplication de deux…"]
    n_6e_m1_r17["6e.m1.r17<br/>Calculer le produit de deux nombres décimaux"]
    n_6e_m1_r18["6e.m1.r18<br/>Résoudre des problèmes mettant en jeu des multi…"]
    n_6e_m1_r19["6e.m1.r19<br/>Diviser un nombre décimal par un nombre entier …"]
    n_6e_m1_r20["6e.m1.r20<br/>Résoudre des problèmes mettant en jeu des divis…"]
    n_6e_m1_r21["6e.m1.r21<br/>Effectuer la division euclidienne d’un nombre e…"]
    n_6e_m1_r22["6e.m1.r22<br/>Résoudre des problèmes mettant en jeu des divis…"]
  end
  subgraph g_5e["Cinquième"]
    direction TB
    n_5e_m1_r02["5e.m1.r02<br/>Additionner, soustraire, multiplier et diviser …"]
    n_5e_m1_r03["5e.m1.r03<br/>Diviser par un nombre décimal."]
    n_5e_m1_r04["5e.m1.r04<br/>Enchainer des opérations."]
    n_5e_m1_r05["5e.m1.r05<br/>Traduire un problème, une succession donnée d’o…"]
    n_5e_m1_r06["5e.m1.r06<br/>Nommer un calcul, distinguer sommes et produits…"]
    n_5e_m1_r07["5e.m1.r07<br/>Connaitre et utiliser la distributivité simple …"]
    n_5e_m1_r24["5e.m1.r24<br/>Entretenir la connaissance et l’utilisation des…"]
  end
  n_6e_m1_r03 --> n_6e_m1_r15
  n_6e_m1_r03 --> n_6e_m1_r16
  n_6e_m1_r16 --> n_6e_m1_r17
  n_6e_m1_r15 --> n_6e_m1_r17
  n_6e_m1_r17 --> n_6e_m1_r18
  n_6e_m1_r14 --> n_6e_m1_r18
  n_6e_m1_r21 --> n_6e_m1_r22
  n_6e_m1_r21 --> n_6e_m1_r19
  n_6e_m1_r19 --> n_6e_m1_r20
  n_6e_m1_r22 --> n_6e_m1_r20
  n_6e_m1_r18 -.->|consolide| n_5e_m1_r02
  n_6e_m1_r20 --> n_5e_m1_r02
  n_6e_m1_r19 ==>|prolonge| n_5e_m1_r03
  n_6e_m1_r03 --> n_5e_m1_r03
  n_6e_m1_r17 --> n_5e_m1_r04
  n_5e_m1_r04 --> n_5e_m1_r05
  n_5e_m1_r04 --> n_5e_m1_r06
  n_5e_m1_r04 --> n_5e_m1_r07
```

Prérequis venus d’autres fils : `6e.m1.r04`, `6e.m1.r11`, `6e.m1.r01`, `6e.m3.r15`, `6e.m1.r26`.

### Nombres relatifs — `nombres-relatifs`

```mermaid
flowchart LR
  subgraph g_5e["Cinquième"]
    direction TB
    n_5e_m1_r11["5e.m1.r11<br/>Définir les nombres relatifs."]
    n_5e_m1_r12["5e.m1.r12<br/>Définir l’opposé et la valeur absolue d’un nomb…"]
    n_5e_m1_r13["5e.m1.r13<br/>Utiliser les nombres relatifs pour représenter …"]
    n_5e_m1_r14["5e.m1.r14<br/>Lire l’abscisse d’un nombre relatif sur une dro…"]
    n_5e_m1_r15["5e.m1.r15<br/>Comparer et ranger dans l’ordre croissant et dé…"]
    n_5e_m1_r16["5e.m1.r16<br/>Additionner deux nombres décimaux relatifs."]
    n_5e_m1_r17["5e.m1.r17<br/>Soustraire deux nombres décimaux relatifs."]
    n_5e_m1_r18["5e.m1.r18<br/>Connaitre et justifier les situations dans lesq…"]
    n_5e_m1_r19["5e.m1.r19<br/>Enchainer additions et soustractions de décimau…"]
    n_5e_m1_r20["5e.m1.r20<br/>Résoudre des problèmes mobilisant addition et s…"]
  end
  n_5e_m1_r11 --> n_5e_m1_r12
  n_5e_m1_r11 --> n_5e_m1_r13
  n_5e_m1_r11 --> n_5e_m1_r14
  n_5e_m1_r12 --> n_5e_m1_r15
  n_5e_m1_r14 --> n_5e_m1_r15
  n_5e_m1_r12 --> n_5e_m1_r16
  n_5e_m1_r16 --> n_5e_m1_r17
  n_5e_m1_r12 --> n_5e_m1_r17
  n_5e_m1_r17 --> n_5e_m1_r18
  n_5e_m1_r18 --> n_5e_m1_r19
  n_5e_m1_r19 --> n_5e_m1_r20
  n_5e_m1_r13 --> n_5e_m1_r20
```

Prérequis venus d’autres fils : `6e.m1.r09`, `6e.m1.r10`, `6e.m1.r14`.

### Statistiques — `statistiques`

```mermaid
flowchart LR
  subgraph g_6e["Sixième"]
    direction TB
    n_6e_m2_r01["6e.m2.r01<br/>L’élève sait lire un tableau, un diagramme en b…"]
    n_6e_m2_r02["6e.m2.r02<br/>Planifier une enquête et recueillir des données"]
    n_6e_m2_r03["6e.m2.r03<br/>Réaliser des mesures et les consigner dans un t…"]
    n_6e_m2_r04["6e.m2.r04<br/>Construire un tableau simple pour présenter des…"]
    n_6e_m2_r05["6e.m2.r05<br/>Faire un choix en filtrant les données d’un tab…"]
  end
  subgraph g_5e["Cinquième"]
    direction TB
    n_5e_m2_r01["5e.m2.r01<br/>Calculer des effectifs et des fréquences (expri…"]
    n_5e_m2_r02["5e.m2.r02<br/>Lire et interpréter des informations présentées…"]
    n_5e_m2_r03["5e.m2.r03<br/>Représenter, sur papier ou à l’aide d’un tableu…"]
    n_5e_m2_r05["5e.m2.r05<br/>Recueillir et organiser des données."]
    n_5e_m2_r06["5e.m2.r06<br/>Calculer et interpréter la moyenne simple d’une…"]
  end
  subgraph g_4e["Quatrième"]
    direction TB
    n_4e_m2_r01["4e.m2.r01<br/>Il lit, interprète et représente des données so…"]
    n_4e_m2_r02["4e.m2.r02<br/>Il calcule et interprète la médiane d’une série…"]
    n_4e_m2_r13["4e.m2.r13<br/>Le travail sur les représentations graphiques, …"]
  end
  subgraph g_3e["Troisième"]
    direction TB
    n_3e_m2_r01["3e.m2.r01<br/>Il calcule et interprète l’étendue d’une série …"]
    n_3e_m2_r02["3e.m2.r02<br/>Il lit, interprète et représente des données so…"]
    n_3e_m2_r03["3e.m2.r03<br/>Le travail sur les représentations graphiques, …"]
  end
  n_5e_m2_r02 --> n_3e_m2_r01
  n_4e_m2_r01 --> n_3e_m2_r01
  n_5e_m2_r03 ==>|prolonge| n_3e_m2_r02
  n_4e_m2_r02 -.->|consolide| n_3e_m2_r03
  n_5e_m2_r01 --> n_3e_m2_r03
  n_5e_m2_r03 -.->|consolide| n_4e_m2_r01
  n_5e_m2_r02 --> n_4e_m2_r02
  n_5e_m2_r01 -.->|consolide| n_4e_m2_r13
  n_5e_m2_r06 --> n_4e_m2_r13
  n_5e_m2_r06 --> n_3e_m2_r03
  n_6e_m2_r01 --> n_6e_m2_r04
  n_6e_m2_r02 --> n_6e_m2_r04
  n_6e_m2_r04 --> n_6e_m2_r03
  n_6e_m2_r01 --> n_6e_m2_r05
  n_6e_m2_r02 ==>|prolonge| n_5e_m2_r05
  n_6e_m2_r04 --> n_5e_m2_r05
  n_5e_m2_r05 --> n_5e_m2_r01
  n_6e_m2_r01 ==>|prolonge| n_5e_m2_r02
  n_5e_m2_r01 --> n_5e_m2_r03
  n_5e_m2_r06 --> n_4e_m2_r02
```

Prérequis venus d’autres fils : `5e.m2.r04`, `6e.m1.r09`, `6e.m1.r23`, `6e.m1.r10`, `6e.m1.r40`, `5e.m1.r29`, `6e.m3.r01`, `6e.m1.r20`.

### Probabilités — `probabilites`

```mermaid
flowchart LR
  subgraph g_6e["Sixième"]
    direction TB
    n_6e_m2_r06["6e.m2.r06<br/>Savoir que la probabilité d’un évènement est un…"]
    n_6e_m2_r07["6e.m2.r07<br/>Calculer des probabilités dans des situations s…"]
    n_6e_m2_r08["6e.m2.r08<br/>Comparer des résultats d’une expérience aléatoi…"]
  end
  subgraph g_5e["Cinquième"]
    direction TB
    n_5e_m2_r07["5e.m2.r07<br/>Aborder les questions relatives au hasard à par…"]
    n_5e_m2_r08["5e.m2.r08<br/>Utiliser le vocabulaire des probabilités dans d…"]
    n_5e_m2_r09["5e.m2.r09<br/>Positionner sur une échelle de probabilité les …"]
    n_5e_m2_r10["5e.m2.r10<br/>Attribuer des probabilités dans des cas simples…"]
    n_5e_m2_r11["5e.m2.r11<br/>Répéter matériellement une expérience aléatoire…"]
  end
  subgraph g_4e["Quatrième"]
    direction TB
    n_4e_m2_r03["4e.m2.r03<br/>Il utilise le vocabulaire des probabilités : ex…"]
    n_4e_m2_r04["4e.m2.r04<br/>Il reconnaît des événements contraires et s’en …"]
    n_4e_m2_r05["4e.m2.r05<br/>Il calcule des probabilités."]
    n_4e_m2_r14["4e.m2.r14<br/>Il sait que la probabilité d’un événement est u…"]
    n_4e_m2_r15["4e.m2.r15<br/>Il exprime des probabilités sous diverses forme…"]
  end
  subgraph g_3e["Troisième"]
    direction TB
    n_3e_m2_r04["3e.m2.r04<br/>À partir de dénombrements, il calcule des proba…"]
    n_3e_m2_r05["3e.m2.r05<br/>Dans des cas très simples, il est cependant pos…"]
    n_3e_m2_r06["3e.m2.r06<br/>Il fait le lien entre stabilisation des fréquen…"]
  end
  n_4e_m2_r05 ==>|prolonge| n_3e_m2_r04
  n_4e_m2_r03 --> n_3e_m2_r04
  n_3e_m2_r04 --> n_3e_m2_r05
  n_4e_m2_r04 --> n_3e_m2_r05
  n_3e_m2_r04 --> n_3e_m2_r06
  n_4e_m2_r03 --> n_4e_m2_r14
  n_4e_m2_r03 --> n_4e_m2_r05
  n_4e_m2_r05 --> n_4e_m2_r15
  n_4e_m2_r03 --> n_4e_m2_r04
  n_4e_m2_r05 --> n_4e_m2_r04
  n_6e_m2_r06 --> n_6e_m2_r07
  n_6e_m2_r07 --> n_6e_m2_r08
  n_6e_m2_r07 -.->|consolide| n_5e_m2_r07
  n_5e_m2_r07 --> n_5e_m2_r08
  n_6e_m2_r06 -.->|consolide| n_5e_m2_r09
  n_5e_m2_r08 --> n_5e_m2_r09
  n_6e_m2_r07 ==>|prolonge| n_5e_m2_r10
  n_5e_m2_r08 --> n_5e_m2_r10
  n_6e_m2_r08 ==>|prolonge| n_5e_m2_r11
  n_5e_m2_r10 --> n_5e_m2_r11
  n_5e_m2_r08 ==>|prolonge| n_4e_m2_r03
  n_5e_m2_r10 ==>|prolonge| n_4e_m2_r05
  n_5e_m2_r09 -.->|consolide| n_4e_m2_r14
```

Prérequis venus d’autres fils : `3e.m2.r03`, `6e.m1.r30`, `6e.m1.r23`, `6e.m1.r40`, `6e.m1.r34`, `5e.m1.r29`, `5e.m2.r01`.

### Proportionnalité — `proportionnalite`

```mermaid
flowchart LR
  subgraph g_6e["Sixième"]
    direction TB
    n_6e_m1_r07["6e.m1.r07<br/>Connaître la définition d’un pourcentage"]
    n_6e_m1_r39["6e.m1.r39<br/>Comprendre le sens d’un pourcentage"]
    n_6e_m1_r40["6e.m1.r40<br/>Calculer une proportion (rapport entre une part…"]
    n_6e_m1_r41["6e.m1.r41<br/>Appliquer un pourcentage à une grandeur ou à un…"]
    n_6e_m2_r09["6e.m2.r09<br/>L’élève sait repérer des relations multiplicati…"]
    n_6e_m2_r10["6e.m2.r10<br/>Il associe de manière automatique les expressio…"]
    n_6e_m2_r11["6e.m2.r11<br/>Connaître la définition de la proportionnalité …"]
    n_6e_m2_r12["6e.m2.r12<br/>Identifier si une situation relève du « modèle …"]
    n_6e_m2_r13["6e.m2.r13<br/>Résoudre un problème de proportionnalité en cho…"]
    n_6e_m2_r14["6e.m2.r14<br/>Représenter une situation de proportionnalité à…"]
    n_6e_m2_r15["6e.m2.r15<br/>S’initier à la résolution de problèmes d’échell…"]
  end
  subgraph g_5e["Cinquième"]
    direction TB
    n_5e_m2_r04["5e.m2.r04<br/>Utiliser des proportions, des pourcentages."]
    n_5e_m2_r12["5e.m2.r12<br/>Identifier des situations de proportionnalité d…"]
    n_5e_m2_r13["5e.m2.r13<br/>Utiliser un coefficient de proportionnalité dan…"]
    n_5e_m2_r14["5e.m2.r14<br/>Représenter une situation de proportionnalité p…"]
    n_5e_m2_r15["5e.m2.r15<br/>Reconnaitre une situation de proportionnalité à…"]
    n_5e_m2_r22["5e.m2.r22<br/>Caractériser graphiquement la proportionnalité."]
  end
  subgraph g_4e["Quatrième"]
    direction TB
    n_4e_m2_r06["4e.m2.r06<br/>Il reconnaît sur un graphique une situation de …"]
    n_4e_m2_r07["4e.m2.r07<br/>Il calcule une quatrième proportionnelle par la…"]
    n_4e_m2_r08["4e.m2.r08<br/>Il utilise une formule liant deux grandeurs dan…"]
    n_4e_m2_r09["4e.m2.r09<br/>Il résout des problèmes en utilisant la proport…"]
  end
  subgraph g_3e["Troisième"]
    direction TB
    n_3e_m2_r07["3e.m2.r07<br/>Il utilise le lien entre pourcentage d’évolutio…"]
    n_3e_m2_r08["3e.m2.r08<br/>Il modélise une situation de proportionnalité à…"]
    n_3e_m2_r09["3e.m2.r09<br/>Il résout des problèmes en utilisant la proport…"]
  end
  n_5e_m2_r04 --> n_3e_m2_r07
  n_4e_m2_r07 --> n_3e_m2_r07
  n_4e_m2_r08 ==>|prolonge| n_3e_m2_r08
  n_4e_m2_r09 ==>|prolonge| n_3e_m2_r09
  n_5e_m2_r13 ==>|prolonge| n_4e_m2_r07
  n_4e_m2_r07 --> n_4e_m2_r08
  n_4e_m2_r06 --> n_4e_m2_r08
  n_4e_m2_r07 --> n_4e_m2_r09
  n_6e_m2_r10 --> n_6e_m2_r11
  n_6e_m2_r09 --> n_6e_m2_r13
  n_6e_m2_r11 --> n_6e_m2_r12
  n_6e_m2_r12 --> n_6e_m2_r13
  n_6e_m2_r13 --> n_6e_m2_r14
  n_6e_m2_r13 --> n_6e_m2_r15
  n_6e_m1_r07 --> n_6e_m1_r39
  n_6e_m1_r39 --> n_6e_m1_r40
  n_6e_m1_r39 --> n_6e_m1_r41
  n_6e_m2_r12 ==>|prolonge| n_5e_m2_r12
  n_5e_m2_r12 --> n_5e_m2_r15
  n_6e_m2_r14 --> n_5e_m2_r15
  n_6e_m2_r13 ==>|prolonge| n_5e_m2_r13
  n_5e_m2_r12 --> n_5e_m2_r13
  n_6e_m2_r14 ==>|prolonge| n_5e_m2_r14
  n_5e_m2_r13 --> n_5e_m2_r14
  n_6e_m1_r41 ==>|prolonge| n_5e_m2_r04
  n_6e_m1_r40 --> n_5e_m2_r04
  n_5e_m2_r13 --> n_5e_m2_r04
  n_5e_m2_r15 --> n_5e_m2_r22
  n_5e_m2_r15 -.->|consolide| n_4e_m2_r06
  n_5e_m2_r13 --> n_4e_m2_r08
```

Prérequis venus d’autres fils : `3e.m2.r15`, `5e.m4.r01`, `6e.m1.r20`, `6e.m1.r18`, `6e.m1.r02`, `6e.m1.r34`, `6e.m1.r33`, `5e.m1.r03`, `5e.m2.r02`, `5e.m2.r18`, `5e.m2.r19`, `6e.m3.r07`.

### Fonctions — `fonctions`

```mermaid
flowchart LR
  subgraph g_5e["Cinquième"]
    direction TB
    n_5e_m2_r16["5e.m2.r16<br/>Introduire l’expression : « en fonction de » da…"]
    n_5e_m2_r17["5e.m2.r17<br/>Produire un tableau de valeurs."]
    n_5e_m2_r18["5e.m2.r18<br/>Placer dans un repère orthogonal donné des poin…"]
    n_5e_m2_r19["5e.m2.r19<br/>Lire et interpréter un graphique cartésien donn…"]
    n_5e_m2_r20["5e.m2.r20<br/>Traduire la relation de dépendance entre deux g…"]
    n_5e_m2_r21["5e.m2.r21<br/>Produire une formule simple représentant la dép…"]
  end
  subgraph g_4e["Quatrième"]
    direction TB
    n_4e_m2_r10["4e.m2.r10<br/>Il produit une formule littérale représentant l…"]
    n_4e_m2_r11["4e.m2.r11<br/>Il représente la dépendance de deux grandeurs p…"]
    n_4e_m2_r12["4e.m2.r12<br/>Il utilise un graphique représentant la dépenda…"]
    n_4e_m2_r16["4e.m2.r16<br/>La dépendance de deux grandeurs est traduite pa…"]
  end
  subgraph g_3e["Troisième"]
    direction TB
    n_3e_m2_r10["3e.m2.r10<br/>Il utilise les notations et le vocabulaire fonc…"]
    n_3e_m2_r12["3e.m2.r12<br/>Il passe d’un mode de représentation d’une fonc…"]
    n_3e_m2_r11["3e.m2.r11<br/>Il détermine, à partir de tous les modes de rep…"]
    n_3e_m2_r13["3e.m2.r13<br/>Il détermine un antécédent à partir d’une repré…"]
    n_3e_m2_r14["3e.m2.r14<br/>Il détermine de manière algébrique l’antécédent…"]
    n_3e_m2_r15["3e.m2.r15<br/>Il représente graphiquement une fonction linéai…"]
    n_3e_m2_r16["3e.m2.r16<br/>Il représente graphiquement […] une fonction af…"]
    n_3e_m2_r17["3e.m2.r17<br/>Il interprète les paramètres d’une fonction aff…"]
    n_3e_m2_r18["3e.m2.r18<br/>Il modélise un phénomène continu par une foncti…"]
    n_3e_m2_r19["3e.m2.r19<br/>Il résout des problèmes modélisés par des fonct…"]
  end
  n_4e_m2_r10 ==>|prolonge| n_3e_m2_r10
  n_3e_m2_r10 --> n_3e_m2_r12
  n_4e_m2_r11 --> n_3e_m2_r12
  n_3e_m2_r10 --> n_3e_m2_r11
  n_4e_m2_r12 ==>|prolonge| n_3e_m2_r13
  n_3e_m2_r10 --> n_3e_m2_r13
  n_3e_m2_r10 --> n_3e_m2_r14
  n_3e_m2_r10 --> n_3e_m2_r15
  n_3e_m2_r15 ==>|prolonge| n_3e_m2_r16
  n_3e_m2_r16 --> n_3e_m2_r17
  n_3e_m2_r12 --> n_3e_m2_r18
  n_4e_m2_r10 --> n_3e_m2_r18
  n_3e_m2_r11 --> n_3e_m2_r19
  n_3e_m2_r13 --> n_3e_m2_r19
  n_3e_m2_r14 --> n_3e_m2_r19
  n_3e_m2_r16 --> n_3e_m2_r19
  n_4e_m2_r10 --> n_4e_m2_r16
  n_4e_m2_r10 --> n_4e_m2_r11
  n_5e_m2_r16 --> n_5e_m2_r17
  n_5e_m2_r16 --> n_5e_m2_r21
  n_5e_m2_r17 --> n_5e_m2_r20
  n_5e_m2_r17 --> n_5e_m2_r18
  n_5e_m2_r18 --> n_5e_m2_r19
  n_5e_m2_r21 -.->|consolide| n_4e_m2_r10
  n_5e_m2_r20 -.->|consolide| n_4e_m2_r16
  n_5e_m2_r18 --> n_4e_m2_r11
  n_5e_m2_r19 -.->|consolide| n_4e_m2_r12
```

Prérequis venus d’autres fils : `5e.m1.r01`, `5e.m4.r01`, `3e.m1.r13`, `3e.m1.r14`, `4e.m2.r06`, `4e.m1.r10`, `5e.m2.r12`, `6e.m2.r04`, `5e.m1.r34`, `5e.m1.r14`, `5e.m2.r02`.

### Grandeurs composées, volumes — `grandeurs-volumes`

```mermaid
flowchart LR
  subgraph g_6e["Sixième"]
    direction TB
    n_6e_m3_r16["6e.m3.r16<br/>Connaître l’unité centimètre cube"]
    n_6e_m3_r17["6e.m3.r17<br/>Comparer des volumes"]
    n_6e_m3_r18["6e.m3.r18<br/>Déterminer un volume"]
  end
  subgraph g_5e["Cinquième"]
    direction TB
    n_5e_m3_r01["5e.m3.r01<br/>Calculer le volume du cube, du pavé droit, du p…"]
    n_5e_m3_r02["5e.m3.r02<br/>Calculer l’aire du disque, le volume du cylindr…"]
    n_5e_m3_r03["5e.m3.r03<br/>Connaitre et convertir des unités usuelles (vol…"]
  end
  subgraph g_4e["Quatrième"]
    direction TB
    n_4e_m3_r01["4e.m3.r01<br/>Il calcule le volume d’une pyramide, d’un cône."]
    n_4e_m3_r02["4e.m3.r02<br/>Des grandeurs produits (par exemple trafic, éne…"]
    n_4e_m3_r03["4e.m3.r03<br/>Il effectue des conversions d’unités sur des gr…"]
    n_4e_m3_r04["4e.m3.r04<br/>Les élèves sont sensibilisés au contrôle de la …"]
    n_4e_m3_r07["4e.m3.r07<br/>Le lien est fait entre le volume d’une pyramide…"]
  end
  subgraph g_3e["Troisième"]
    direction TB
    n_3e_m3_r01["3e.m3.r01<br/>Il calcule le volume d’une boule."]
    n_3e_m3_r02["3e.m3.r02<br/>Il calcule les volumes d’assemblages de solides…"]
    n_3e_m3_r03["3e.m3.r03<br/>Il mène des calculs sur des grandeurs mesurable…"]
    n_3e_m3_r04["3e.m3.r04<br/>Il résout des problèmes utilisant les conversio…"]
    n_3e_m3_r05["3e.m3.r05<br/>Il vérifie la cohérence des résultats du point …"]
  end
  n_4e_m3_r01 ==>|prolonge| n_3e_m3_r01
  n_3e_m3_r01 --> n_3e_m3_r02
  n_4e_m3_r01 --> n_3e_m3_r02
  n_5e_m3_r01 --> n_3e_m3_r02
  n_4e_m3_r02 -.->|consolide| n_3e_m3_r03
  n_4e_m3_r03 -.->|consolide| n_3e_m3_r04
  n_4e_m3_r04 -.->|consolide| n_3e_m3_r05
  n_4e_m3_r02 --> n_4e_m3_r03
  n_4e_m3_r02 --> n_4e_m3_r04
  n_5e_m3_r01 --> n_4e_m3_r07
  n_4e_m3_r07 --> n_4e_m3_r01
  n_5e_m3_r02 --> n_3e_m3_r02
  n_5e_m3_r02 --> n_4e_m3_r01
  n_6e_m3_r16 --> n_6e_m3_r18
  n_6e_m3_r18 --> n_6e_m3_r17
  n_6e_m3_r18 ==>|prolonge| n_5e_m3_r01
  n_5e_m3_r01 --> n_5e_m3_r02
  n_5e_m3_r03 --> n_5e_m3_r02
  n_6e_m3_r16 ==>|prolonge| n_5e_m3_r03
  n_5e_m3_r01 --> n_5e_m3_r03
  n_5e_m3_r02 --> n_4e_m3_r07
  n_5e_m3_r03 --> n_4e_m3_r03
```

Prérequis venus d’autres fils : `4e.m1.r04`, `4e.m1.r02`, `4e.m2.r08`, `5e.m3.r04`, `6e.m3.r11`, `5e.m1.r30`, `5e.m3.r05`, `6e.m1.r03`, `5e.m1.r31`.

### Longueurs, périmètres et aires — `longueurs-perimetres-aires`

```mermaid
flowchart LR
  subgraph g_6e["Sixième"]
    direction TB
    n_6e_m3_r02["6e.m3.r02<br/>L’élève connaît les significations des préfixes…"]
    n_6e_m3_r03["6e.m3.r03<br/>L’élève sait convertir en mètre une longueur do…"]
    n_6e_m3_r05["6e.m3.r05<br/>Il sait que le périmètre d’une figure plane est…"]
    n_6e_m3_r06["6e.m3.r06<br/>Savoir que le périmètre du disque est proportio…"]
    n_6e_m3_r07["6e.m3.r07<br/>Connaître la formule du périmètre d’un disque"]
    n_6e_m3_r08["6e.m3.r08<br/>Calculer des périmètres de figures composées"]
    n_6e_m3_r09["6e.m3.r09<br/>Résoudre des problèmes impliquant des longueurs"]
    n_6e_m3_r10["6e.m3.r10<br/>L’élève sait comparer des aires sans avoir reco…"]
    n_6e_m3_r11["6e.m3.r11<br/>L’élève sait que 1 cm² est l’aire d’un carré de…"]
    n_6e_m3_r12["6e.m3.r12<br/>Dans des cas simples, l’élève sait déterminer l…"]
    n_6e_m3_r13["6e.m3.r13<br/>L’élève sait que : 1 m² = 1 m × 1 m = 10 dm × 1…"]
    n_6e_m3_r14["6e.m3.r14<br/>Effectuer des conversions d’aire"]
    n_6e_m3_r15["6e.m3.r15<br/>Connaître la formule de l’aire d’un carré ou d’…"]
  end
  subgraph g_5e["Cinquième"]
    direction TB
    n_5e_m3_r04["5e.m3.r04<br/>Calculer l’aire d’un triangle."]
    n_5e_m3_r05["5e.m3.r05<br/>Savoir calculer l’aire d’un parallélogramme et …"]
    n_5e_m3_r06["5e.m3.r06<br/>Résoudre des problèmes faisant appel à des conv…"]
  end
  n_6e_m3_r02 --> n_6e_m3_r03
  n_6e_m3_r05 --> n_6e_m3_r06
  n_6e_m3_r06 --> n_6e_m3_r07
  n_6e_m3_r07 --> n_6e_m3_r08
  n_6e_m3_r05 --> n_6e_m3_r08
  n_6e_m3_r08 --> n_6e_m3_r09
  n_6e_m3_r03 --> n_6e_m3_r09
  n_6e_m3_r05 --> n_6e_m3_r10
  n_6e_m3_r11 --> n_6e_m3_r12
  n_6e_m3_r12 --> n_6e_m3_r15
  n_6e_m3_r11 --> n_6e_m3_r13
  n_6e_m3_r15 --> n_6e_m3_r13
  n_6e_m3_r03 --> n_6e_m3_r13
  n_6e_m3_r13 --> n_6e_m3_r14
  n_6e_m3_r15 --> n_5e_m3_r04
  n_5e_m3_r04 --> n_5e_m3_r05
  n_6e_m3_r15 --> n_5e_m3_r05
  n_6e_m3_r14 ==>|prolonge| n_5e_m3_r06
  n_5e_m3_r05 --> n_5e_m3_r06
```

Prérequis venus d’autres fils : `6e.m1.r03`, `6e.m1.r15`, `6e.m2.r11`, `6e.m1.r17`, `6e.m1.r11`, `6e.m2.r15`.

### Horaires et durées — `horaires-durees`

```mermaid
flowchart LR
  subgraph g_6e["Sixième"]
    direction TB
    n_6e_m3_r19["6e.m3.r19<br/>L’élève lit l’heure sur un cadran à aiguilles o…"]
    n_6e_m3_r20["6e.m3.r20<br/>L’élève connaît les unités de mesure de durées …"]
    n_6e_m3_r21["6e.m3.r21<br/>Effectuer des calculs sur des horaires et des d…"]
    n_6e_m3_r22["6e.m3.r22<br/>Résoudre des problèmes impliquant des horaires …"]
    n_6e_m3_r23["6e.m3.r23<br/>Convertir des durées"]
  end
  n_6e_m3_r19 --> n_6e_m3_r21
  n_6e_m3_r20 --> n_6e_m3_r21
  n_6e_m3_r21 --> n_6e_m3_r22
  n_6e_m3_r20 --> n_6e_m3_r23
  n_6e_m3_r23 --> n_6e_m3_r22
```

Prérequis venus d’autres fils : `6e.m1.r22`, `6e.m1.r25`.

### Thalès, agrandissement, triangles semblables — `thales-similitude`

```mermaid
flowchart LR
  subgraph g_4e["Quatrième"]
    direction TB
    n_4e_m3_r05["4e.m3.r05<br/>Il utilise un rapport d’agrandissement ou de ré…"]
    n_4e_m4_r03["4e.m4.r03<br/>Les cas d’égalité des triangles sont présentés …"]
    n_4e_m4_r04["4e.m4.r04<br/>Le théorème de Thalès et sa réciproque dans la …"]
    n_4e_m3_r08["4e.m3.r08<br/>Il construit un agrandissement ou une réduction…"]
  end
  subgraph g_3e["Troisième"]
    direction TB
    n_3e_m3_r07["3e.m3.r07<br/>Il résout des problèmes en utilisant la proport…"]
    n_3e_m4_r04["3e.m4.r04<br/>Les triangles semblables : une définition et un…"]
    n_3e_m4_r05["3e.m4.r05<br/>Le théorème de Thalès et sa réciproque dans la …"]
  end
  n_4e_m3_r05 ==>|prolonge| n_3e_m3_r07
  n_4e_m4_r03 --> n_3e_m4_r04
  n_4e_m4_r04 ==>|prolonge| n_3e_m4_r05
  n_4e_m3_r05 --> n_4e_m4_r04
```

Prérequis venus d’autres fils : `3e.m2.r09`, `4e.m2.r07`, `5e.m4.r02`, `5e.m4.r03`, `4e.m4.r12`, `4e.m2.r09`, `4e.m1.r04`, `5e.m4.r10`.

### Pythagore et trigonométrie — `trigonometrie`

```mermaid
flowchart LR
  subgraph g_4e["Quatrième"]
    direction TB
    n_4e_m4_r05["4e.m4.r05<br/>le théorème de Pythagore (plusieurs démonstrati…"]
    n_4e_m4_r06["4e.m4.r06<br/>La définition du cosinus d’un angle d’un triang…"]
  end
  subgraph g_3e["Troisième"]
    direction TB
    n_3e_m4_r06["3e.m4.r06<br/>Il utilise les lignes trigonométriques dans un …"]
  end
  n_4e_m4_r06 ==>|prolonge| n_3e_m4_r06
  n_4e_m4_r05 --> n_3e_m4_r06
  n_4e_m4_r05 --> n_4e_m4_r06
```

Prérequis venus d’autres fils : `4e.m1.r05`, `4e.m4.r04`.

### Transformations — `transformations`

```mermaid
flowchart LR
  subgraph g_6e["Sixième"]
    direction TB
    n_6e_m4_r03["6e.m4.r03<br/>Il reconnaît si une figure possède un ou plusie…"]
    n_6e_m4_r19["6e.m4.r19<br/>Connaître la définition du symétrique d’un poin…"]
    n_6e_m4_r20["6e.m4.r20<br/>Connaître et utiliser les propriétés de la symé…"]
  end
  subgraph g_5e["Cinquième"]
    direction TB
    n_5e_m4_r03["5e.m4.r03<br/>Définir le demi-tour, ou symétrie centrale."]
    n_5e_m4_r07["5e.m4.r07<br/>Reconnaitre et construire le symétrique d’une f…"]
  end
  subgraph g_4e["Quatrième"]
    direction TB
    n_4e_m3_r06["4e.m3.r06<br/>Il comprend l’effet d’une translation : conserv…"]
    n_4e_m4_r07["4e.m4.r07<br/>Il transforme une figure par translation."]
    n_4e_m4_r08["4e.m4.r08<br/>Il identifie des translations dans des frises e…"]
    n_4e_m4_r13["4e.m4.r13<br/>[…] le lien est alors fait entre translation et…"]
  end
  subgraph g_3e["Troisième"]
    direction TB
    n_3e_m3_r06["3e.m3.r06<br/>Il calcule des grandeurs géométriques (longueur…"]
    n_3e_m4_r07["3e.m4.r07<br/>Les élèves transforment (à la main ou à l’aide …"]
    n_3e_m4_r08["3e.m4.r08<br/>Les élèves transforment (à la main ou à l’aide …"]
    n_3e_m4_r09["3e.m4.r09<br/>Il identifie des rotations et des homothéties d…"]
  end
  n_4e_m3_r06 ==>|prolonge| n_3e_m3_r06
  n_4e_m4_r07 ==>|prolonge| n_3e_m4_r07
  n_5e_m4_r03 --> n_3e_m4_r08
  n_4e_m4_r08 ==>|prolonge| n_3e_m4_r09
  n_3e_m4_r07 --> n_3e_m4_r09
  n_3e_m4_r08 --> n_3e_m4_r09
  n_5e_m4_r03 --> n_4e_m4_r07
  n_4e_m4_r07 --> n_4e_m4_r13
  n_4e_m4_r07 --> n_4e_m4_r08
  n_6e_m4_r19 --> n_6e_m4_r20
  n_6e_m4_r03 --> n_6e_m4_r20
  n_6e_m4_r19 --> n_5e_m4_r03
  n_6e_m4_r20 -.->|consolide| n_5e_m4_r07
  n_6e_m4_r20 --> n_4e_m4_r07
```

Prérequis venus d’autres fils : `6e.m3.r01`, `4e.m3.r05`, `3e.m4.r05`, `6e.m4.r09`, `6e.m4.r13`, `6e.m4.r06`, `6e.m4.r05`, `5e.m4.r19`.

### Angles, figures et démonstration — `geometrie-raisonnement`

```mermaid
flowchart LR
  subgraph g_6e["Sixième"]
    direction TB
    n_6e_m3_r01["6e.m3.r01<br/>Mesurer un angle"]
    n_6e_m4_r01["6e.m4.r01<br/>L’élève connaît le lexique et le codage des obj…"]
    n_6e_m4_r02["6e.m4.r02<br/>Il reconnaît un carré, un rectangle, un triangl…"]
    n_6e_m4_r12["6e.m4.r12<br/>Connaître et utiliser les angles ainsi que le l…"]
    n_6e_m4_r13["6e.m4.r13<br/>Connaître la définition de la bissectrice d’un …"]
    n_6e_m4_r14["6e.m4.r14<br/>Utiliser la définition de la bissectrice d’un a…"]
    n_6e_m4_r15["6e.m4.r15<br/>Construire des triangles"]
    n_6e_m4_r16["6e.m4.r16<br/>Connaître et utiliser les propriétés angulaires…"]
    n_6e_m4_r17["6e.m4.r17<br/>Connaître la valeur de la somme des mesures des…"]
    n_6e_m4_r18["6e.m4.r18<br/>Savoir que les médiatrices d’un triangle sont c…"]
  end
  subgraph g_5e["Cinquième"]
    direction TB
    n_5e_m3_r07["5e.m3.r07<br/>Savoir qu’un angle droit mesure 90°, qu’un angl…"]
    n_5e_m4_r02["5e.m4.r02<br/>Caractériser le parallélisme par les angles : a…"]
    n_5e_m4_r08["5e.m4.r08<br/>Reconnaitre et citer sur une configuration géom…"]
    n_5e_m4_r09["5e.m4.r09<br/>Reconnaitre un triangle isocèle, équilatéral ou…"]
    n_5e_m4_r10["5e.m4.r10<br/>Connaitre la somme des angles d’un triangle et …"]
    n_5e_m4_r11["5e.m4.r11<br/>Construire des triangles à partir de données pa…"]
    n_5e_m4_r12["5e.m4.r12<br/>Connaitre les propriétés des médiatrices et du …"]
    n_5e_m4_r13["5e.m4.r13<br/>Définir et tracer les hauteurs dans un triangle."]
    n_5e_m4_r14["5e.m4.r14<br/>Définir et tracer les médianes dans un triangle."]
    n_5e_m4_r15["5e.m4.r15<br/>Démontrer qu’une médiane partage un triangle en…"]
    n_5e_m4_r16["5e.m4.r16<br/>Utiliser ces propriétés dans le cas de triangle…"]
    n_5e_m4_r17["5e.m4.r17<br/>Reconnaitre en justifiant un quadrilatère, un p…"]
    n_5e_m4_r18["5e.m4.r18<br/>Définir le parallélogramme."]
    n_5e_m4_r19["5e.m4.r19<br/>Connaitre les propriétés caractéristiques des c…"]
    n_5e_m4_r20["5e.m4.r20<br/>Définir les parallélogrammes particuliers (rect…"]
  end
  subgraph g_4e["Quatrième"]
    direction TB
    n_4e_m4_r09["4e.m4.r09<br/>Il mène des raisonnements en utilisant des prop…"]
    n_4e_m4_r11["4e.m4.r11<br/>À partir des connaissances suivantes : […] il m…"]
    n_4e_m4_r12["4e.m4.r12<br/>Le lien est fait avec la construction d’un tria…"]
    n_4e_m4_r14["4e.m4.r14<br/>Il mobilise les connaissances des figures, des …"]
  end
  subgraph g_3e["Troisième"]
    direction TB
    n_3e_m4_r10["3e.m4.r10<br/>Il mobilise les connaissances des figures, des …"]
  end
  n_4e_m4_r09 ==>|prolonge| n_3e_m4_r10
  n_6e_m3_r01 --> n_4e_m4_r12
  n_5e_m4_r02 --> n_4e_m4_r09
  n_4e_m4_r12 --> n_4e_m4_r11
  n_6e_m3_r01 --> n_6e_m4_r12
  n_6e_m4_r01 --> n_6e_m4_r12
  n_6e_m4_r12 --> n_6e_m4_r13
  n_6e_m4_r13 --> n_6e_m4_r14
  n_6e_m3_r01 --> n_6e_m4_r14
  n_6e_m3_r01 --> n_6e_m4_r15
  n_6e_m4_r01 --> n_6e_m4_r15
  n_6e_m4_r12 --> n_6e_m4_r17
  n_6e_m3_r01 --> n_6e_m4_r17
  n_6e_m4_r17 --> n_6e_m4_r16
  n_6e_m4_r01 --> n_6e_m4_r16
  n_6e_m4_r15 --> n_6e_m4_r18
  n_6e_m4_r01 --> n_6e_m4_r02
  n_6e_m3_r01 -.->|consolide| n_5e_m3_r07
  n_5e_m4_r08 --> n_5e_m4_r02
  n_6e_m4_r12 ==>|prolonge| n_5e_m4_r08
  n_6e_m4_r13 --> n_5e_m4_r08
  n_6e_m4_r01 -.->|consolide| n_5e_m4_r09
  n_6e_m4_r16 --> n_5e_m4_r09
  n_6e_m4_r17 ==>|prolonge| n_5e_m4_r10
  n_5e_m4_r02 --> n_5e_m4_r10
  n_6e_m4_r15 ==>|prolonge| n_5e_m4_r11
  n_5e_m4_r10 --> n_5e_m4_r11
  n_6e_m4_r18 ==>|prolonge| n_5e_m4_r12
  n_5e_m4_r09 --> n_5e_m4_r12
  n_6e_m4_r01 --> n_5e_m4_r13
  n_5e_m4_r14 --> n_5e_m4_r15
  n_5e_m4_r13 --> n_5e_m4_r16
  n_5e_m4_r15 --> n_5e_m4_r16
  n_5e_m4_r12 --> n_5e_m4_r16
  n_6e_m4_r02 ==>|prolonge| n_5e_m4_r17
  n_5e_m4_r18 --> n_5e_m4_r17
  n_5e_m4_r20 --> n_5e_m4_r17
  n_5e_m4_r02 --> n_5e_m4_r18
  n_5e_m4_r18 --> n_5e_m4_r19
  n_5e_m4_r19 --> n_5e_m4_r20
  n_5e_m4_r11 -.->|consolide| n_4e_m4_r12
  n_5e_m4_r08 --> n_4e_m4_r09
```

Prérequis venus d’autres fils : `3e.m4.r05`, `3e.m4.r04`, `3e.m4.r07`, `3e.m4.r08`, `4e.m4.r03`, `4e.m4.r05`, `4e.m4.r07`, `4e.m3.r06`, `6e.m3.r04`, `6e.m4.r04`, `6e.m4.r10`, `6e.m4.r07`, `5e.m4.r03`, `6e.m4.r05`, `5e.m3.r04`.

### Repérage et représentation de l’espace — `espace`

```mermaid
flowchart LR
  subgraph g_6e["Sixième"]
    direction TB
    n_6e_m4_r21["6e.m4.r21<br/>L’élève identifie dans un ensemble de solides l…"]
    n_6e_m4_r22["6e.m4.r22<br/>Voir dans l’espace des assemblages de cubes"]
  end
  subgraph g_5e["Cinquième"]
    direction TB
    n_5e_m4_r01["5e.m4.r01<br/>Sur une droite graduée : […] Dans le plan muni …"]
    n_5e_m4_r04["5e.m4.r04<br/>Reconnaitre des vues (de dessus, dessous…) d’em…"]
    n_5e_m4_r05["5e.m4.r05<br/>Construire et mettre en relation différentes re…"]
    n_5e_m4_r06["5e.m4.r06<br/>Savoir mettre en relation une représentation en…"]
  end
  subgraph g_4e["Quatrième"]
    direction TB
    n_4e_m4_r01["4e.m4.r01<br/>Il se repère dans un pavé droit."]
    n_4e_m4_r02["4e.m4.r02<br/>Il construit et met en relation une représentat…"]
    n_4e_m4_r10["4e.m4.r10<br/>Il utilise le vocabulaire du repérage : absciss…"]
  end
  subgraph g_3e["Troisième"]
    direction TB
    n_3e_m4_r01["3e.m4.r01<br/>Il se repère sur une sphère (latitude, longitud…"]
    n_3e_m4_r02["3e.m4.r02<br/>Il construit et met en relation différentes rep…"]
    n_3e_m4_r03["3e.m4.r03<br/>Un logiciel de géométrie est utilisé pour visua…"]
  end
  n_4e_m4_r01 ==>|prolonge| n_3e_m4_r01
  n_4e_m4_r02 ==>|prolonge| n_3e_m4_r02
  n_3e_m4_r02 --> n_3e_m4_r03
  n_5e_m4_r01 ==>|prolonge| n_4e_m4_r01
  n_4e_m4_r10 --> n_4e_m4_r01
  n_6e_m4_r21 --> n_6e_m4_r22
  n_6e_m4_r22 ==>|prolonge| n_5e_m4_r04
  n_6e_m4_r21 --> n_5e_m4_r05
  n_5e_m4_r04 --> n_5e_m4_r05
  n_5e_m4_r05 --> n_5e_m4_r06
  n_5e_m4_r05 ==>|prolonge| n_4e_m4_r02
```

Prérequis venus d’autres fils : `4e.m3.r05`, `6e.m3.r18`, `5e.m1.r14`, `6e.m3.r07`.

### Distances, cercles et médiatrice — `distances-cercles-mediatrice`

```mermaid
flowchart LR
  subgraph g_6e["Sixième"]
    direction TB
    n_6e_m3_r04["6e.m3.r04<br/>L’élève sait utiliser le compas comme outil de …"]
    n_6e_m4_r04["6e.m4.r04<br/>Connaître et utiliser la définition de la dista…"]
    n_6e_m4_r05["6e.m4.r05<br/>Connaître et utiliser la définition du milieu d…"]
    n_6e_m4_r06["6e.m4.r06<br/>Connaître les définitions d’un cercle, d’un dis…"]
    n_6e_m4_r07["6e.m4.r07<br/>Comprendre la définition d’un cercle et celle d…"]
    n_6e_m4_r08["6e.m4.r08<br/>Résoudre des problèmes mettant en jeu des dista…"]
    n_6e_m4_r09["6e.m4.r09<br/>Connaître la définition de la médiatrice d’un s…"]
    n_6e_m4_r10["6e.m4.r10<br/>Comprendre et utiliser la propriété caractérist…"]
    n_6e_m4_r11["6e.m4.r11<br/>Résoudre des problèmes en s’appuyant sur la pro…"]
  end
  n_6e_m4_r04 --> n_6e_m4_r05
  n_6e_m3_r04 --> n_6e_m4_r04
  n_6e_m4_r04 --> n_6e_m4_r06
  n_6e_m4_r06 --> n_6e_m4_r07
  n_6e_m4_r04 --> n_6e_m4_r07
  n_6e_m4_r07 --> n_6e_m4_r08
  n_6e_m4_r05 --> n_6e_m4_r09
  n_6e_m4_r09 --> n_6e_m4_r10
  n_6e_m4_r04 --> n_6e_m4_r10
  n_6e_m4_r10 --> n_6e_m4_r11
  n_6e_m4_r06 --> n_6e_m4_r11
```

Prérequis venus d’autres fils : `6e.m4.r01`.

### Algorithmique et programmation — `algorithmique`

```mermaid
flowchart LR
  subgraph g_6e["Sixième"]
    direction TB
    n_6e_m5_r01["6e.m5.r01<br/>Identifier une instruction ou une séquence d’in…"]
    n_6e_m5_r02["6e.m5.r02<br/>Produire et exécuter une séquence d’instructions"]
    n_6e_m5_r03["6e.m5.r03<br/>Répéter à la main une séquence d’instructions p…"]
    n_6e_m5_r04["6e.m5.r04<br/>Programmer la construction d’un chemin simple"]
  end
  subgraph g_5e["Cinquième"]
    direction TB
    n_5e_m5_r01["5e.m5.r01<br/>Les notions aperçues au cycle 3 sont définies e…"]
    n_5e_m5_r02["5e.m5.r02<br/>Manipuler des instructions simples et les séque…"]
    n_5e_m5_r03["5e.m5.r03<br/>Identifier les entrées et sorties d’un programm…"]
    n_5e_m5_r04["5e.m5.r04<br/>Représenter des formules sous la forme d’une ex…"]
    n_5e_m5_r05["5e.m5.r05<br/>Calculer la valeur de formules à l’aide d’une s…"]
    n_5e_m5_r06["5e.m5.r06<br/>Prévoir la valeur d’une expression informatique…"]
    n_5e_m5_r07["5e.m5.r07<br/>Analyser un programme simple donné et modifier …"]
    n_5e_m5_r08["5e.m5.r08<br/>Effectuer une boucle inconditionnelle simple pe…"]
  end
  subgraph g_4e["Quatrième"]
    direction TB
    n_4e_m5_r01["4e.m5.r01<br/>Il gère le déclenchement d’un script en réponse…"]
    n_4e_m5_r02["4e.m5.r02<br/>Il écrit une séquence d’instructions (condition…"]
    n_4e_m5_r03["4e.m5.r03<br/>Il intègre une variable dans un programme de dé…"]
    n_4e_m5_r04["4e.m5.r04<br/>Il réalise des activités d’algorithmique débran…"]
    n_4e_m5_r05["4e.m5.r05<br/>Il met en ordre et/ou complète des blocs fourni…"]
    n_4e_m5_r06["4e.m5.r06<br/>Il écrit un script de déplacement ou de constru…"]
    n_4e_m5_r07["4e.m5.r07<br/>Il décompose un problème en sous-problèmes et t…"]
    n_4e_m5_r08["4e.m5.r08<br/>Il construit une figure en créant un motif et e…"]
    n_4e_m5_r09["4e.m5.r09<br/>Il utilise simultanément les boucles « Répéter …"]
    n_4e_m5_r10["4e.m5.r10<br/>Il écrit plusieurs scripts fonctionnant en para…"]
  end
  subgraph g_3e["Troisième"]
    direction TB
    n_3e_m5_r01["3e.m5.r01<br/>Il décompose un problème en sous-problèmes et t…"]
    n_3e_m5_r02["3e.m5.r02<br/>Il construit une figure en créant un motif et e…"]
    n_3e_m5_r03["3e.m5.r03<br/>Il utilise simultanément les boucles « Répéter …"]
    n_3e_m5_r04["3e.m5.r04<br/>Il écrit plusieurs scripts fonctionnant en para…"]
  end
  n_4e_m5_r02 --> n_3e_m5_r01
  n_4e_m5_r02 ==>|prolonge| n_3e_m5_r02
  n_3e_m5_r01 --> n_3e_m5_r02
  n_4e_m5_r02 ==>|prolonge| n_3e_m5_r03
  n_4e_m5_r03 --> n_3e_m5_r03
  n_4e_m5_r01 ==>|prolonge| n_3e_m5_r04
  n_4e_m5_r04 --> n_4e_m5_r05
  n_4e_m5_r05 --> n_4e_m5_r06
  n_4e_m5_r06 --> n_4e_m5_r02
  n_4e_m5_r06 --> n_4e_m5_r03
  n_4e_m5_r02 --> n_4e_m5_r01
  n_4e_m5_r03 --> n_4e_m5_r07
  n_4e_m5_r06 ==>|prolonge| n_4e_m5_r08
  n_4e_m5_r02 ==>|prolonge| n_4e_m5_r09
  n_4e_m5_r01 ==>|prolonge| n_4e_m5_r10
  n_6e_m5_r01 --> n_6e_m5_r02
  n_6e_m5_r02 --> n_6e_m5_r03
  n_6e_m5_r03 --> n_6e_m5_r04
  n_6e_m5_r02 ==>|prolonge| n_5e_m5_r02
  n_6e_m5_r01 --> n_5e_m5_r02
  n_5e_m5_r02 --> n_5e_m5_r01
  n_5e_m5_r02 --> n_5e_m5_r03
  n_5e_m5_r03 --> n_5e_m5_r04
  n_5e_m5_r04 --> n_5e_m5_r05
  n_5e_m5_r05 --> n_5e_m5_r06
  n_6e_m5_r03 ==>|prolonge| n_5e_m5_r08
  n_5e_m5_r02 --> n_5e_m5_r08
  n_5e_m5_r08 --> n_5e_m5_r07
  n_5e_m5_r02 --> n_5e_m5_r07
  n_5e_m5_r02 -.->|consolide| n_4e_m5_r05
  n_5e_m5_r08 --> n_4e_m5_r06
  n_5e_m5_r07 --> n_4e_m5_r03
  n_6e_m5_r02 --> n_4e_m5_r04
```

Prérequis venus d’autres fils : `3e.m2.r06`, `4e.m2.r05`, `6e.m1.r43`, `6e.m3.r01`, `5e.m1.r05`, `5e.m1.r04`, `5e.m1.r01`.

## 2. Le programme, séquence par séquence

### Sixième (`6e`)

#### Séquence 1 — Nombres, calcul et résolution de problèmes (`6e.m1`)

| item | texte du programme | leçon d’accueil | part de |
|---|---|---|---|
| `6e.m1.r01` | L’élève restitue de manière automatique les résultats suivants, relatifs aux relations entre 1/1,000 ; 1/100 ; 1/10 et 1 : […] (L’élève restitue de manière automatique les résultats suivants, relatifs aux relations entre 1/1,000 ; 1/100 ; 1/10 et 1 : 1 = 10/10 = 100/100 = 1,000/1,000 ; 1/10 = 10/100 = 100/1,000 ; 1/100 = 10/1,000 ; 1 = 10 × 1/10 = 100 × 1/100 ; 1/10 = 10 × 1/100. ; L’élève restitue de manière automatique les équivalences d’écriture suivantes : 1/10 = 0,1 ; 1/100 = 0,01 ; 1/1,000 = 0,001.) | `fractions-decimales-et-ecriture-a-virgule` _(prévue)_ | — |
| `6e.m1.r02` | L’élève passe de manière automatique d’une écriture sous forme de fraction décimale ou de somme de fractions décimales à une écriture décimale, et inversement. (L’élève passe de manière automatique d’une écriture sous forme de fraction décimale ou de somme de fractions décimales à une écriture décimale, et inversement. ; Par exemple, il sait que les écritures 4,107/1,000 ; 4 + 107/1,000 ; 4 + 1/10 + 7/1,000 ; 4,107, représentent le même nombre.) | `fractions-decimales-et-ecriture-a-virgule` _(prévue)_ | `6e.m1.r04`, `6e.m1.r01` |
| `6e.m1.r03` | L’élève applique de manière automatique la procédure de multiplication d’un nombre décimal par 1, par 10, par 100 ou par 1 000, en lien avec la numération. (L’élève applique de manière automatique la procédure de multiplication d’un nombre décimal par 1, par 10, par 100 ou par 1 000, en lien avec la numération. ; Il applique de manière automatique la procédure de division d’un nombre décimal par 1, par 10, par 100 ou par 1 000.) | `multiplier-par-10-ou-par-0-1` _(prévue)_ | `6e.m1.r04` |
| `6e.m1.r04` | Connaître et utiliser la valeur des chiffres selon leur rang dans l’écriture d’un nombre (Connaître et utiliser la valeur des chiffres selon leur rang dans l’écriture d’un nombre ; Connaître les liens entre les unités de numération unité, dizaine, centaine, millier, dixième, centième, millième) | `lire-et-ecrire-les-grands-nombres` _(prévue)_ | — |
| `6e.m1.r05` | Connaître des grands nombres entiers | `lire-et-ecrire-les-grands-nombres` _(prévue)_ | `6e.m1.r04` |
| `6e.m1.r06` | Reconnaître un nombre décimal | `fractions-decimales-et-ecriture-a-virgule` _(prévue)_ | `6e.m1.r02` |
| `6e.m1.r07` | Connaître la définition d’un pourcentage | `lire-et-appliquer-un-pourcentage` _(prévue)_ | `6e.m1.r02` |
| `6e.m1.r08` | Associer et utiliser différentes écritures d’un nombre décimal : écriture à virgule, fraction, nombre mixte, pourcentage | `ranger-des-fractions-et-des-nombres-mixtes` _(prévue)_ | `6e.m1.r21`, `6e.m1.r28`, `6e.m1.r02` |
| `6e.m1.r09` | Placer sur une demi-droite graduée un point dont l’abscisse est un nombre décimal (Placer sur une demi-droite graduée un point dont l’abscisse est un nombre décimal ; Repérer un nombre décimal sur une demi-droite graduée) | `placer-et-comparer-des-decimaux` _(prévue)_ | `6e.m1.r02` |
| `6e.m1.r10` | Comparer deux nombres décimaux (Comparer deux nombres décimaux ; Ordonner une liste de nombres décimaux) | `placer-et-comparer-des-decimaux` _(prévue)_ | `6e.m1.r04`, `6e.m1.r09` |
| `6e.m1.r11` | Donner la valeur arrondie à l’unité, au dixième ou au centième, d’un nombre décimal | `encadrer-et-arrondir-un-decimal` _(prévue)_ | `6e.m1.r13` |
| `6e.m1.r12` | Déterminer ou connaître la valeur arrondie de certains nombres non décimaux | `completer-une-multiplication-a-trou` _(prévue)_ | `6e.m1.r32`, prolonge `6e.m1.r11` |
| `6e.m1.r13` | Encadrer un nombre décimal par deux nombres décimaux, intercaler un nombre décimal entre deux nombres décimaux | `encadrer-et-arrondir-un-decimal` _(prévue)_ | `6e.m1.r10` |
| `6e.m1.r14` | Additionner et soustraire des nombres décimaux | `additionner-et-soustraire-des-decimaux` _(prévue)_ | `6e.m1.r04`, `6e.m1.r11` |
| `6e.m1.r15` | Multiplier un nombre entier ou un nombre décimal par 0,1, par 0,01, et par 0,001 (Multiplier un nombre entier ou un nombre décimal par 0,1, par 0,01, et par 0,001 ; Connaître le lien avec la division par 10, 100 et par 1 000) | `multiplier-par-10-ou-par-0-1` _(prévue)_ | `6e.m1.r01`, `6e.m1.r03` |
| `6e.m1.r16` | Comprendre le sens de la multiplication de deux nombres décimaux | `multiplier-deux-decimaux` _(prévue)_ | `6e.m1.r03` |
| `6e.m1.r17` | Calculer le produit de deux nombres décimaux (Calculer le produit de deux nombres décimaux ; Contrôler les résultats à l’aide d’ordres de grandeur) | `multiplier-deux-decimaux` _(prévue)_ | `6e.m1.r16`, `6e.m1.r15`, `6e.m1.r11` |
| `6e.m1.r18` | Résoudre des problèmes mettant en jeu des multiplications entre des nombres décimaux | `problemes-de-multiplication-et-priorites` _(prévue)_ | `6e.m1.r17`, `6e.m1.r14` |
| `6e.m1.r19` | Diviser un nombre décimal par un nombre entier non nul inférieur à 10 | `poser-une-division-decimale` _(prévue)_ | `6e.m1.r21`, `6e.m1.r11` |
| `6e.m1.r20` | Résoudre des problèmes mettant en jeu des divisions décimales | `poser-une-division-decimale` _(prévue)_ | `6e.m1.r19`, `6e.m1.r22` |
| `6e.m1.r21` | Effectuer la division euclidienne d’un nombre entier par un nombre entier inférieur à 100 | `poser-une-division-euclidienne` _(prévue)_ | — |
| `6e.m1.r22` | Résoudre des problèmes mettant en jeu des divisions euclidiennes | `problemes-de-division-euclidienne` _(prévue)_ | `6e.m1.r21` |
| `6e.m1.r23` | L’élève sait reconnaître une fraction sur des représentations variées, par exemple : […] | `fraction-et-division` _(prévue)_ | — |
| `6e.m1.r24` | L’élève connaît des relations entre 1/4, 1/2, 3/4 et 1, et complète de manière automatique des « égalités à trous » du type : […] | `additionner-et-soustraire-des-fractions-simples` _(prévue)_ | `6e.m1.r34` |
| `6e.m1.r25` | L’élève sait passer de manière automatique d’une écriture fractionnaire à une écriture décimale, et inversement, dans les cas suivants : 1/4 = 0,25 ; 1/2 = 0,5 ; 3/4 = 0,75 ; 3/2 = 1,5 ; 4/2 = 2 ; 5/2 = 2,5. | `fraction-et-division` _(prévue)_ | `6e.m1.r28`, `6e.m1.r02` |
| `6e.m1.r26` | Les notions de diviseur et de multiple et les tables de multiplication sont réactivées en vue de leur utilisation dans le calcul sur les fractions (simplification, addition et soustraction). | `poser-une-division-euclidienne` _(prévue)_ | `6e.m1.r21` |
| `6e.m1.r27` | L’élève sait calculer 2/3 de 12 œufs, 3/4 de 10 m. | `prendre-une-fraction-d-un-nombre` _(prévue)_ | — |
| `6e.m1.r28` | Relier une fraction au résultat exact de la division de son numérateur par son dénominateur (Relier une fraction au résultat exact de la division de son numérateur par son dénominateur ; Comprendre et connaître la définition du quotient d’un entier a par un entier b non nul) | `fraction-et-division` _(prévue)_ | `6e.m1.r23`, `6e.m1.r19` |
| `6e.m1.r29` | Compléter des égalités à trous multiplicatives | `completer-une-multiplication-a-trou` _(prévue)_ | `6e.m1.r28` |
| `6e.m1.r30` | Placer une fraction sur une demi-droite graduée dans des cas simples | `placer-des-fractions-sur-une-demi-droite` _(prévue)_ | prolonge `6e.m1.r09`, `6e.m1.r28`, `6e.m1.r31` |
| `6e.m1.r31` | Graduer un segment de longueur donnée | `placer-des-fractions-sur-une-demi-droite` _(prévue)_ | `6e.m1.r23` |
| `6e.m1.r32` | Savoir que la fraction a/b peut représenter un nombre entier, un nombre décimal non entier ou un nombre non décimal | `completer-une-multiplication-a-trou` _(prévue)_ | `6e.m1.r28`, `6e.m1.r19` |
| `6e.m1.r33` | Utiliser une multiplication pour appliquer une fraction à un nombre entier | `prendre-une-fraction-d-un-nombre` _(prévue)_ | prolonge `6e.m1.r27`, `6e.m1.r28`, `6e.m1.r29` |
| `6e.m1.r34` | Établir des égalités de fractions | `ecrire-des-fractions-egales` _(prévue)_ | `6e.m1.r26`, `6e.m1.r30` |
| `6e.m1.r35` | Comparer et encadrer des fractions (Comparer et encadrer des fractions ; Ordonner une liste de nombres écrits sous forme de fractions ou de nombres mixtes) | `ranger-des-fractions-et-des-nombres-mixtes` _(prévue)_ | `6e.m1.r34`, `6e.m1.r30` |
| `6e.m1.r36` | Additionner et soustraire des fractions | `additionner-et-soustraire-des-fractions-simples` _(prévue)_ | `6e.m1.r24`, `6e.m1.r34`, `6e.m1.r26` |
| `6e.m1.r37` | Multiplier une fraction par un nombre entier | `multiplier-une-fraction-par-un-entier` _(prévue)_ | prolonge `6e.m1.r33` |
| `6e.m1.r38` | Résoudre des problèmes mettant en jeu des fractions (Résoudre des problèmes mettant en jeu des fractions ; Inventer des problèmes mettant en jeu des fractions) | `multiplier-une-fraction-par-un-entier` _(prévue)_ | `6e.m1.r36`, `6e.m1.r37` |
| `6e.m1.r39` | Comprendre le sens d’un pourcentage | `lire-et-appliquer-un-pourcentage` _(prévue)_ | `6e.m1.r07` |
| `6e.m1.r40` | Calculer une proportion (rapport entre une partie et le tout) et l’exprimer sous forme de pourcentage dans des cas simples | `lire-et-appliquer-un-pourcentage` _(prévue)_ | `6e.m1.r39`, `6e.m1.r34` |
| `6e.m1.r41` | Appliquer un pourcentage à une grandeur ou à un nombre | `lire-et-appliquer-un-pourcentage` _(prévue)_ | prolonge `6e.m1.r33`, `6e.m1.r39` |
| `6e.m1.r42` | Utiliser des modèles pré-algébriques pour résoudre des problèmes algébriques | `schematiser-un-probleme-en-barres` _(prévue)_ | `6e.m1.r14`, `6e.m1.r20` |
| `6e.m1.r43` | Identifier la structure d’un motif évolutif en repérant une régularité et en identifiant une structure | `motifs-qui-grandissent` _(prévue)_ | `6e.m1.r18` |

#### Séquence 2 — Organisation et gestion de données et probabilités ; La proportionnalité (`6e.m2`)

| item | texte du programme | leçon d’accueil | part de |
|---|---|---|---|
| `6e.m2.r01` | L’élève sait lire un tableau, un diagramme en barres, un diagramme circulaire ou une courbe dans des cas adaptés à une lecture immédiate. | `lire-et-construire-des-diagrammes` _(prévue)_ | `6e.m1.r09`, `6e.m1.r23` |
| `6e.m2.r02` | Planifier une enquête et recueillir des données | `recueillir-des-donnees-dans-un-tableau` _(prévue)_ | — |
| `6e.m2.r03` | Réaliser des mesures et les consigner dans un tableau | `recueillir-des-donnees-dans-un-tableau` _(prévue)_ | `6e.m2.r04` |
| `6e.m2.r04` | Construire un tableau simple pour présenter des données (observations, caractères) | `recueillir-des-donnees-dans-un-tableau` _(prévue)_ | `6e.m2.r01`, `6e.m2.r02` |
| `6e.m2.r05` | Faire un choix en filtrant les données d’un tableau selon un critère | `filtrer-les-donnees-d-un-tableau` _(prévue)_ | `6e.m2.r01`, `6e.m1.r10` |
| `6e.m2.r06` | Savoir que la probabilité d’un évènement est un nombre compris entre 0 et 1 | `echelle-des-probabilites` _(prévue)_ | `6e.m1.r30`, `6e.m1.r23` |
| `6e.m2.r07` | Calculer des probabilités dans des situations simples d’équiprobabilité | `calculer-une-probabilite-simple` _(prévue)_ | `6e.m2.r06`, `6e.m1.r40`, `6e.m1.r34` |
| `6e.m2.r08` | Comparer des résultats d’une expérience aléatoire répétée à une probabilité calculée | `comparer-frequence-et-probabilite` _(prévue)_ | `6e.m2.r07`, `6e.m1.r40` |
| `6e.m2.r09` | L’élève sait repérer des relations multiplicatives simples entre des nombres (double, quadruple, moitié, tiers, quart). | `reconnaitre-une-situation-de-proportionnalite` _(prévue)_ | — |
| `6e.m2.r10` | Il associe de manière automatique les expressions du type : « 4 fois plus grand, 4 fois plus petit, 5 fois plus, 5 fois moins » à une multiplication ou à une division. | `reconnaitre-une-situation-de-proportionnalite` _(prévue)_ | — |
| `6e.m2.r11` | Connaître la définition de la proportionnalité entre deux grandeurs et la mettre en lien avec des expressions de la vie courante | `reconnaitre-une-situation-de-proportionnalite` _(prévue)_ | `6e.m2.r10` |
| `6e.m2.r12` | Identifier si une situation relève du « modèle » de la proportionnalité | `reconnaitre-une-situation-de-proportionnalite` _(prévue)_ | `6e.m2.r11` |
| `6e.m2.r13` | Résoudre un problème de proportionnalité en choisissant une procédure adaptée : propriété de linéarité pour la multiplication ou l’addition, retour à l’unité | `resoudre-un-probleme-de-proportionnalite` _(prévue)_ | `6e.m2.r09`, `6e.m2.r12`, `6e.m1.r20`, `6e.m1.r18` |
| `6e.m2.r14` | Représenter une situation de proportionnalité à l’aide d’un tableau ou de notations symboliques | `tableau-de-proportionnalite` _(prévue)_ | `6e.m2.r13` |
| `6e.m2.r15` | S’initier à la résolution de problèmes d’échelles | `utiliser-une-echelle-graphique` _(prévue)_ | `6e.m2.r13` |

#### Séquence 3 — Grandeurs et mesures (`6e.m3`)

| item | texte du programme | leçon d’accueil | part de |
|---|---|---|---|
| `6e.m3.r01` | Mesurer un angle (Mesurer un angle ; Construire un angle de mesure donnée) | `mesurer-et-construire-un-angle` _(prévue)_ | — |
| `6e.m3.r02` | L’élève connaît les significations des préfixes allant du kilo- au milli-, ainsi que les relations entre le mètre, ses multiples et ses sous-multiples, et fait le lien avec les unités de numération du système décimal. (L’élève connaît les significations des préfixes allant du kilo- au milli-, ainsi que les relations entre le mètre, ses multiples et ses sous-multiples, et fait le lien avec les unités de numération du système décimal. ; L’élève connaît les relations entre deux unités successives du système décimal, par exemple : 1 dm = 10 cm et 1 cm = 1/10 dm = 0,1 dm.) | `convertir-des-longueurs` _(prévue)_ | `6e.m1.r03` |
| `6e.m3.r03` | L’élève sait convertir en mètre une longueur donnée dans une autre unité, multiple ou sous-multiple du mètre. (L’élève sait convertir en mètre une longueur donnée dans une autre unité, multiple ou sous-multiple du mètre. ; Inversement, l’élève sait convertir dans une unité donnée une longueur exprimée en mètre.) | `convertir-des-longueurs` _(prévue)_ | `6e.m3.r02`, `6e.m1.r15` |
| `6e.m3.r04` | L’élève sait utiliser le compas comme outil de report de longueurs. | `distance-et-milieu-d-un-segment` _(prévue)_ | — |
| `6e.m3.r05` | Il sait que le périmètre d’une figure plane est la longueur de son contour. (Il sait que le périmètre d’une figure plane est la longueur de son contour. ; L’élève sait calculer le périmètre d’un carré et d’un rectangle.) | `perimetre-du-disque` _(prévue)_ | — |
| `6e.m3.r06` | Savoir que le périmètre du disque est proportionnel à son diamètre | `perimetre-du-disque` _(prévue)_ | `6e.m3.r05`, `6e.m2.r11` |
| `6e.m3.r07` | Connaître la formule du périmètre d’un disque (Connaître la formule du périmètre d’un disque ; Calculer le périmètre d’un disque) | `perimetre-du-disque` _(prévue)_ | `6e.m3.r06`, `6e.m1.r17`, `6e.m1.r11` |
| `6e.m3.r08` | Calculer des périmètres de figures composées | `perimetre-de-figures-composees` _(prévue)_ | `6e.m3.r07`, `6e.m3.r05` |
| `6e.m3.r09` | Résoudre des problèmes impliquant des longueurs | `perimetre-de-figures-composees` _(prévue)_ | `6e.m3.r08`, `6e.m3.r03` |
| `6e.m3.r10` | L’élève sait comparer des aires sans avoir recours à la mesure, par superposition ou par découpage et recollement de surfaces. | `comparer-et-mesurer-des-aires` _(prévue)_ | `6e.m3.r05` |
| `6e.m3.r11` | L’élève sait que 1 cm² est l’aire d’un carré de 1 cm de côté, que 1 m² est l’aire d’un carré de 1 m de côté, que 1 dm² est l’aire d’un carré de 1 dm de côté. | `comparer-et-mesurer-des-aires` _(prévue)_ | — |
| `6e.m3.r12` | Dans des cas simples, l’élève sait déterminer l’aire d’une surface en s’appuyant sur un quadrillage composé de carreaux dont les côtés mesurent 1 cm. | `comparer-et-mesurer-des-aires` _(prévue)_ | `6e.m3.r11` |
| `6e.m3.r13` | L’élève sait que : 1 m² = 1 m × 1 m = 10 dm × 10 dm = 10 × 10 dm² = 100 dm² ; 1 dm² = 1 dm × 1 dm = 10 cm × 10 cm = 10 × 10 cm² = 100 cm². (L’élève sait que : 1 m² = 1 m × 1 m = 10 dm × 10 dm = 10 × 10 dm² = 100 dm² ; 1 dm² = 1 dm × 1 dm = 10 cm × 10 cm = 10 × 10 cm² = 100 cm². ; L’élève mémorise que 1 cm² est égal à un centième de 1 dm², qu’il écrit 1 cm² = 1/100 dm² ou 1 cm² = 0,01 dm². ; L’élève mémorise que 1 dm² est égal à un centième de 1 m², qu’il écrit 1 dm² = 1/100 m² ou 1 dm² = 0,01 m².) | `convertir-des-aires` _(prévue)_ | `6e.m3.r11`, `6e.m3.r15`, `6e.m3.r03` |
| `6e.m3.r14` | Effectuer des conversions d’aire | `convertir-des-aires` _(prévue)_ | `6e.m3.r13`, `6e.m1.r03` |
| `6e.m3.r15` | Connaître la formule de l’aire d’un carré ou d’un rectangle (Connaître la formule de l’aire d’un carré ou d’un rectangle ; Calculer l’aire d’un carré ou d’un rectangle) | `aire-du-rectangle-et-du-carre` _(prévue)_ | `6e.m3.r12`, `6e.m1.r17` |
| `6e.m3.r16` | Connaître l’unité centimètre cube | `volume-en-centimetres-cubes` _(prévue)_ | prolonge `6e.m3.r11` |
| `6e.m3.r17` | Comparer des volumes | `volume-en-centimetres-cubes` _(prévue)_ | `6e.m3.r18` |
| `6e.m3.r18` | Déterminer un volume | `volume-en-centimetres-cubes` _(prévue)_ | `6e.m3.r16` |
| `6e.m3.r19` | L’élève lit l’heure sur un cadran à aiguilles ou sur un affichage digital (heures, minutes et secondes). (L’élève lit l’heure sur un cadran à aiguilles ou sur un affichage digital (heures, minutes et secondes). ; L’élève place les aiguilles pour qu’une horloge indique une heure donnée.) | `calculer-un-horaire-ou-une-duree` _(prévue)_ | — |
| `6e.m3.r20` | L’élève connaît les unités de mesure de durées jour, heure, minute et seconde et les relations qui les lient. (L’élève connaît les unités de mesure de durées jour, heure, minute et seconde et les relations qui les lient. ; L’élève sait combien de jours il y a dans une année (bissextile ou non), combien d’années il y a dans un siècle, et dans un millénaire. ; L’élève sait qu’une demi-heure c’est 30 minutes, qu’un quart d’heure c’est 15 minutes, que trois quarts d’heure c’est 45 minutes.) | `calculer-un-horaire-ou-une-duree` _(prévue)_ | — |
| `6e.m3.r21` | Effectuer des calculs sur des horaires et des durées | `calculer-un-horaire-ou-une-duree` _(prévue)_ | `6e.m3.r19`, `6e.m3.r20` |
| `6e.m3.r22` | Résoudre des problèmes impliquant des horaires et des durées | `convertir-des-durees` _(prévue)_ | `6e.m3.r21`, `6e.m3.r23` |
| `6e.m3.r23` | Convertir des durées | `convertir-des-durees` _(prévue)_ | `6e.m3.r20`, `6e.m1.r22`, `6e.m1.r25` |

#### Séquence 4 — Espace et géométrie (`6e.m4`)

| item | texte du programme | leçon d’accueil | part de |
|---|---|---|---|
| `6e.m4.r01` | L’élève connaît le lexique et le codage des objets de base de la géométrie plane : angle droit, égalité de longueurs, égalité d’angles. (L’élève connaît le lexique et le codage des objets de base de la géométrie plane : angle droit, égalité de longueurs, égalité d’angles. ; Il sait coder des angles droits et des longueurs égales.) | `tracer-des-perpendiculaires-et-des-paralleles` _(prévue)_ | — |
| `6e.m4.r02` | Il reconnaît un carré, un rectangle, un triangle. | `quadrilateres-particuliers` _(prévue)_ | `6e.m4.r01` |
| `6e.m4.r03` | Il reconnaît si une figure possède un ou plusieurs axes de symétrie. | `trouver-les-axes-de-symetrie` _(prévue)_ | `6e.m4.r09`, `6e.m4.r13` |
| `6e.m4.r04` | Connaître et utiliser la définition de la distance entre deux points | `distance-et-milieu-d-un-segment` _(prévue)_ | `6e.m3.r04` |
| `6e.m4.r05` | Connaître et utiliser la définition du milieu d’un segment | `distance-et-milieu-d-un-segment` _(prévue)_ | `6e.m4.r04` |
| `6e.m4.r06` | Connaître les définitions d’un cercle, d’un disque, d’un rayon, d’un diamètre, d’une corde | `cercle-et-disque` _(prévue)_ | `6e.m4.r04` |
| `6e.m4.r07` | Comprendre la définition d’un cercle et celle d’un disque sous la forme d’ensembles de points | `cercle-et-disque` _(prévue)_ | `6e.m4.r06`, `6e.m4.r04` |
| `6e.m4.r08` | Résoudre des problèmes mettant en jeu des distances à un point | `cercle-et-disque` _(prévue)_ | `6e.m4.r07` |
| `6e.m4.r09` | Connaître la définition de la médiatrice d’un segment | `mediatrice-d-un-segment` _(prévue)_ | `6e.m4.r05`, `6e.m4.r01` |
| `6e.m4.r10` | Comprendre et utiliser la propriété caractéristique de la médiatrice d’un segment | `mediatrice-d-un-segment` _(prévue)_ | `6e.m4.r09`, `6e.m4.r04` |
| `6e.m4.r11` | Résoudre des problèmes en s’appuyant sur la propriété caractéristique de la médiatrice | `problemes-de-mediatrice` _(prévue)_ | `6e.m4.r10`, `6e.m4.r06` |
| `6e.m4.r12` | Connaître et utiliser les angles ainsi que le lexique et les notations qui s’y rapportent : angle droit, angle plat, angle plein, angle nul, angle aigu, angle obtus, angles opposés par le sommet, angles adjacents, angles supplémentaires | `nommer-et-classer-les-angles` _(prévue)_ | `6e.m3.r01`, `6e.m4.r01` |
| `6e.m4.r13` | Connaître la définition de la bissectrice d’un angle saillant | `bissectrice-d-un-angle` _(prévue)_ | `6e.m4.r12` |
| `6e.m4.r14` | Utiliser la définition de la bissectrice d’un angle pour effectuer des constructions et résoudre des problèmes | `bissectrice-d-un-angle` _(prévue)_ | `6e.m4.r13`, `6e.m3.r01` |
| `6e.m4.r15` | Construire des triangles | `construire-un-triangle-de-mesures-donnees` _(prévue)_ | `6e.m3.r04`, `6e.m3.r01`, `6e.m4.r01`, `6e.m4.r04` |
| `6e.m4.r16` | Connaître et utiliser les propriétés angulaires des triangles particuliers : triangle rectangle, triangle isocèle, triangle équilatéral | `angles-des-triangles-particuliers` _(prévue)_ | `6e.m4.r17`, `6e.m4.r01` |
| `6e.m4.r17` | Connaître la valeur de la somme des mesures des angles d’un triangle (Connaître la valeur de la somme des mesures des angles d’un triangle ; L’utiliser pour calculer des angles, effectuer des constructions et résoudre des problèmes) | `angles-d-un-triangle-et-angle-plat` _(prévue)_ | `6e.m4.r12`, `6e.m3.r01` |
| `6e.m4.r18` | Savoir que les médiatrices d’un triangle sont concourantes (Savoir que les médiatrices d’un triangle sont concourantes ; Connaître et construire le cercle circonscrit à un triangle) | `mediatrices-concourantes-d-un-triangle` _(prévue)_ | `6e.m4.r10`, `6e.m4.r07`, `6e.m4.r15` |
| `6e.m4.r19` | Connaître la définition du symétrique d’un point par rapport à une droite | `symetrique-d-un-point` _(prévue)_ | `6e.m4.r09` |
| `6e.m4.r20` | Connaître et utiliser les propriétés de la symétrie axiale pour effectuer des constructions | `construire-le-symetrique-d-une-figure` _(prévue)_ | `6e.m4.r19`, `6e.m4.r03`, `6e.m4.r06` |
| `6e.m4.r21` | L’élève identifie dans un ensemble de solides lesquels sont des pyramides, des boules, des cubes, des cylindres, des pavés, des cônes ou des prismes droits. | `reconnaitre-les-solides` _(prévue)_ | — |
| `6e.m4.r22` | Voir dans l’espace des assemblages de cubes | `vues-d-un-assemblage-de-cubes` _(prévue)_ | `6e.m4.r21`, `6e.m3.r18` |

#### Séquence 5 — Initiation à la pensée informatique (`6e.m5`)

| item | texte du programme | leçon d’accueil | part de |
|---|---|---|---|
| `6e.m5.r01` | Identifier une instruction ou une séquence d’instructions | `instructions-et-sequences` _(prévue)_ | — |
| `6e.m5.r02` | Produire et exécuter une séquence d’instructions | `instructions-et-sequences` _(prévue)_ | `6e.m5.r01` |
| `6e.m5.r03` | Répéter à la main une séquence d’instructions pour accomplir une tâche imposée | `repeter-une-sequence` _(prévue)_ | `6e.m5.r02`, `6e.m1.r43` |
| `6e.m5.r04` | Programmer la construction d’un chemin simple | `programmer-un-chemin` _(prévue)_ | `6e.m5.r03`, `6e.m3.r01` |

### Cinquième (`5e`)

#### Séquence 1 — Nombres et calculs — Opérations, Nombres relatifs, Nombres rationnels, Puissances, Calcul littéral et algébrique (`5e.m1`)

| item | texte du programme | leçon d’accueil | part de |
|---|---|---|---|
| `5e.m1.r01` | Calculer la valeur d’une expression littérale par substitution. | `valeur-d-une-expression-avec-puissances` _(prévue)_ | `5e.m1.r04`, `5e.m1.r34` |
| `5e.m1.r02` | Additionner, soustraire, multiplier et diviser pour résoudre des problèmes et contrôler la vraisemblance de son résultat. (Connaitre le sens et les situations d’emploi de ces opérations.) | `diviser-par-un-decimal` _(prévue)_ | consolide `6e.m1.r18`, `6e.m1.r20` |
| `5e.m1.r03` | Diviser par un nombre décimal. | `diviser-par-un-decimal` _(prévue)_ | prolonge `6e.m1.r19`, `6e.m1.r03` |
| `5e.m1.r04` | Enchainer des opérations. (Connaitre et utiliser les priorités opératoires.) | `priorites-operatoires` _(prévue)_ | `6e.m1.r17` |
| `5e.m1.r05` | Traduire un problème, une succession donnée d’opérations, un programme de calcul, en une seule expression, en faisant appel ou non à des parenthèses. | `priorites-operatoires` _(prévue)_ | `5e.m1.r04` |
| `5e.m1.r06` | Nommer un calcul, distinguer sommes et produits, termes et facteurs. | `priorites-operatoires` _(prévue)_ | `5e.m1.r04` |
| `5e.m1.r07` | Connaitre et utiliser la distributivité simple sur des exemples numériques. | `distributivite-pour-calculer-vite` _(prévue)_ | `5e.m1.r04`, `6e.m3.r15` |
| `5e.m1.r08` | Utiliser les notions de multiples et diviseurs. | `multiples-diviseurs-division-euclidienne` _(prévue)_ | prolonge `6e.m1.r26`, `6e.m1.r21` |
| `5e.m1.r09` | Connaitre les critères de divisibilité par 3 et par 9. | `criteres-par-3-et-9-et-diviseurs` _(prévue)_ | `5e.m1.r08` |
| `5e.m1.r10` | Mobiliser un algorithme dans le cadre du calcul numérique. | `criteres-par-3-et-9-et-diviseurs` _(prévue)_ | `5e.m1.r08`, `6e.m5.r02` |
| `5e.m1.r11` | Définir les nombres relatifs. (Définir la notion de nombre positif, strictement positif, négatif, strictement négatif.) | `decouvrir-les-nombres-relatifs` _(prévue)_ | `6e.m1.r09` |
| `5e.m1.r12` | Définir l’opposé et la valeur absolue d’un nombre. | `decouvrir-les-nombres-relatifs` _(prévue)_ | `5e.m1.r11` |
| `5e.m1.r13` | Utiliser les nombres relatifs pour représenter des grandeurs observables qui peuvent prendre des valeurs inférieures à zéro (température, temps, altitude, etc.), en particulier dans le cadre de la résolution de problèmes. | `decouvrir-les-nombres-relatifs` _(prévue)_ | `5e.m1.r11` |
| `5e.m1.r14` | Lire l’abscisse d’un nombre relatif sur une droite graduée et placer un nombre relatif d’abscisse donnée. | `decouvrir-les-nombres-relatifs` _(prévue)_ | prolonge `6e.m1.r09`, `5e.m1.r11` |
| `5e.m1.r15` | Comparer et ranger dans l’ordre croissant et décroissant des nombres décimaux relatifs. | `comparer-des-nombres-relatifs` _(prévue)_ | prolonge `6e.m1.r10`, `5e.m1.r12`, `5e.m1.r14` |
| `5e.m1.r16` | Additionner deux nombres décimaux relatifs. (Additionner plusieurs nombres décimaux relatifs.) | `additionner-des-relatifs` _(prévue)_ | prolonge `6e.m1.r14`, `5e.m1.r12` |
| `5e.m1.r17` | Soustraire deux nombres décimaux relatifs. | `soustraire-des-relatifs` _(prévue)_ | `5e.m1.r16`, `5e.m1.r12` |
| `5e.m1.r18` | Connaitre et justifier les situations dans lesquelles des parenthèses sont indispensables au sens des écritures. (Simplifier l’écriture de sommes comportant des parenthèses.) | `soustraire-des-relatifs` _(prévue)_ | `5e.m1.r17` |
| `5e.m1.r19` | Enchainer additions et soustractions de décimaux relatifs. | `enchainer-additions-et-soustractions-de-relatifs` _(prévue)_ | `5e.m1.r18` |
| `5e.m1.r20` | Résoudre des problèmes mobilisant addition et soustraction de nombres décimaux relatifs. | `enchainer-additions-et-soustractions-de-relatifs` _(prévue)_ | `5e.m1.r19`, `5e.m1.r13` |
| `5e.m1.r21` | Comparer des fractions. | `comparer-des-fractions` _(prévue)_ | prolonge `6e.m1.r35`, `6e.m1.r34`, `5e.m1.r08` |
| `5e.m1.r22` | Additionner et soustraire des fractions de dénominateurs quelconques. | `additionner-des-fractions` _(prévue)_ | prolonge `6e.m1.r36`, `5e.m1.r21`, `5e.m1.r24`, `5e.m1.r08` |
| `5e.m1.r23` | Résoudre des problèmes avec des additions et soustractions de fractions. | `problemes-de-fractions-en-barres` _(prévue)_ | prolonge `6e.m1.r38`, `5e.m1.r22` |
| `5e.m1.r24` | Entretenir la connaissance et l’utilisation des tables de multiplication. | `additionner-des-fractions` _(prévue)_ | consolide `6e.m1.r26` |
| `5e.m1.r25` | Entretenir l’écriture décimale des fractions simples comme […] | `ecritures-d-une-fraction` _(prévue)_ | consolide `6e.m1.r25` |
| `5e.m1.r26` | Faire vivre la notion de nombre quotient en complétant des multiplications à trou : 3 × … = 7 puis 3 × […] = … | `ecritures-d-une-fraction` _(prévue)_ | consolide `6e.m1.r28`, `6e.m1.r29` |
| `5e.m1.r27` | Écrire une fraction sous la forme d’une somme d’un nombre entier et d’une fraction inférieure à 1 : […] | `ecritures-d-une-fraction` _(prévue)_ | consolide `6e.m1.r08` |
| `5e.m1.r28` | Prendre une fraction simple d’un nombre : le […] de 18 ; le […] de 12. | `problemes-de-fractions-en-barres` _(prévue)_ | consolide `6e.m1.r27` |
| `5e.m1.r29` | Écrire un même nombre sous de multiples formes, par exemple dire que 1,2 = […] | `ecritures-d-une-fraction` _(prévue)_ | prolonge `6e.m1.r08`, `5e.m1.r27` |
| `5e.m1.r30` | Découvrir la notion de puissance d’un nombre et sa notation dans le cas du carré et du cube. (Savoir écrire un nombre sous la forme d’une puissance 2 ou 3.) | `carre-et-cube-d-un-nombre` _(prévue)_ | `6e.m1.r17`, `6e.m3.r15` |
| `5e.m1.r31` | Connaitre les carrés des entiers de 0 à 12. (Connaitre le cube de 10.) | `carre-et-cube-d-un-nombre` _(prévue)_ | `5e.m1.r30`, `5e.m1.r24` |
| `5e.m1.r32` | Calculer la valeur numérique d’expressions contenant des puissances simples, additions, soustractions et produits. (Calculer la valeur d’une expression littérale contenant une puissance simple.) | `valeur-d-une-expression-avec-puissances` _(prévue)_ | `5e.m1.r30`, `5e.m1.r04`, `5e.m1.r01` |
| `5e.m1.r33` | Identifier des régularités et poursuivre une suite de motifs évolutive. (Trouver le nombre d’éléments pour une étape donnée dans une suite de motifs évolutive. ; Identifier la structure d’un motif évolutif en repérant une régularité.) | `motifs-et-formules` _(prévue)_ | prolonge `6e.m1.r43` |
| `5e.m1.r34` | Produire des formules (double, triple, carré, successeur, prédécesseur, aire, périmètre, etc.). | `motifs-et-formules` _(prévue)_ | `5e.m1.r05`, `5e.m1.r33` |
| `5e.m1.r35` | Tester si une égalité entre expressions algébriques comportant une variable est vraie ou fausse. | `tester-une-egalite` _(prévue)_ | `5e.m1.r01`, `5e.m1.r38` |
| `5e.m1.r36` | Déterminer si une expression littérale est une somme ou un produit. | `developper-et-factoriser-avec-k` _(prévue)_ | prolonge `5e.m1.r06` |
| `5e.m1.r37` | Exploiter les relations k(a + b) = ka + kb ou k(a – b) = ka – kb pour factoriser, ou développer une expression littérale. | `developper-et-factoriser-avec-k` _(prévue)_ | prolonge `5e.m1.r07`, `5e.m1.r36` |
| `5e.m1.r38` | Réduire une expression littérale de la forme ax + b, où a et b sont des nombres décimaux. | `reduire-une-expression-litterale` _(prévue)_ | `5e.m1.r37`, `5e.m1.r30` |
| `5e.m1.r39` | Démontrer une propriété générale par le calcul littéral. (Utiliser un contre-exemple pour démontrer qu’une assertion est fausse.) | `conjecturer-puis-demontrer` _(prévue)_ | `5e.m1.r34`, `5e.m1.r37`, `5e.m1.r31` |
| `5e.m1.r40` | Formuler des conjectures en s’appuyant sur un langage algorithmique ou un tableur. | `conjecturer-puis-demontrer` _(prévue)_ | `5e.m1.r01`, `5e.m1.r10` |
| `5e.m1.r41` | Donner à la lettre le statut d’inconnue. (Modéliser des problèmes relevant des opérations à trous par des équations du type ax = c ou x + b = c .) | `nombre-cache-et-lettre-inconnue` _(prévue)_ | prolonge `6e.m1.r42`, `5e.m1.r35` |
| `5e.m1.r42` | Résoudre des équations du type ax = c ou x + b = c par des méthodes arithmétiques s'appuyant sur les opérations inverses. | `resoudre-par-operation-inverse` _(prévue)_ | `5e.m1.r41`, `5e.m1.r26`, `5e.m1.r17` |

#### Séquence 2 — Organisation et gestion de données et probabilités ; Proportionnalité, fonctions (`5e.m2`)

| item | texte du programme | leçon d’accueil | part de |
|---|---|---|---|
| `5e.m2.r01` | Calculer des effectifs et des fréquences (exprimées sous forme décimale, fractionnaire ou de pourcentage). | `effectifs-et-frequences` _(prévue)_ | `5e.m2.r05`, `6e.m1.r40`, `5e.m1.r29` |
| `5e.m2.r02` | Lire et interpréter des informations présentées sous forme de tableaux, de diagrammes et de graphiques. | `lire-et-representer-des-donnees` _(prévue)_ | prolonge `6e.m2.r01` |
| `5e.m2.r03` | Représenter, sur papier ou à l’aide d’un tableur-grapheur, des données sous la forme d’un tableau, d’un diagramme (diagramme en barres, diagramme circulaire) ou d’un graphique cartésien. (Choisir une représentation adaptée à ce qu’il convient de mettre en avant.) | `lire-et-representer-des-donnees` _(prévue)_ | `5e.m2.r01`, `6e.m3.r01` |
| `5e.m2.r04` | Utiliser des proportions, des pourcentages. (Calculer, appliquer des proportions, des pourcentages.) | `proportions-et-pourcentages` _(prévue)_ | prolonge `6e.m1.r41`, `6e.m1.r40`, `5e.m2.r13`, `5e.m2.r02` |
| `5e.m2.r05` | Recueillir et organiser des données. | `effectifs-et-frequences` _(prévue)_ | prolonge `6e.m2.r02`, `6e.m2.r04` |
| `5e.m2.r06` | Calculer et interpréter la moyenne simple d’une série de données. | `moyenne-d-une-serie` _(prévue)_ | `6e.m1.r20` |
| `5e.m2.r07` | Aborder les questions relatives au hasard à partir de problèmes simples. | `experiences-aleatoires-et-evenements` _(prévue)_ | consolide `6e.m2.r07` |
| `5e.m2.r08` | Utiliser le vocabulaire des probabilités dans des contextes concrets : expérience aléatoire, issue, évènement. | `experiences-aleatoires-et-evenements` _(prévue)_ | `5e.m2.r07` |
| `5e.m2.r09` | Positionner sur une échelle de probabilité les évènements du type : (évènement impossible ; ; évènement certain ; ; obtenir pile en lançant une pièce équilibrée ; ; obtenir une valeur donnée en lançant un dé équilibré ; ; obtenir une couleur d’une boule lors du tirage dans une urne ; ; ne pas obtenir la bonne combinaison au loto ; ; obtenir 10 fois de suite la valeur 1 en lançant un dé à six faces.) | `experiences-aleatoires-et-evenements` _(prévue)_ | consolide `6e.m2.r06`, `5e.m2.r08` |
| `5e.m2.r10` | Attribuer des probabilités dans des cas simples (équiprobabilité). | `une-chance-sur-quatre` _(prévue)_ | prolonge `6e.m2.r07`, `5e.m2.r08`, `5e.m1.r29` |
| `5e.m2.r11` | Répéter matériellement une expérience aléatoire simple. (Enregistrer les résultats observés dans un tableau d’effectifs et de fréquences.) | `repeter-une-experience-aleatoire` _(prévue)_ | prolonge `6e.m2.r08`, `5e.m2.r01`, `5e.m2.r10` |
| `5e.m2.r12` | Identifier des situations de proportionnalité dans des contextes concrets (prix, recettes, distances, échelles). | `proportionnel-ou-pas` _(prévue)_ | prolonge `6e.m2.r12` |
| `5e.m2.r13` | Utiliser un coefficient de proportionnalité dans des contextes concrets (prix unitaire, vitesse moyenne, échelle, etc.). | `coefficient-de-proportionnalite` _(prévue)_ | prolonge `6e.m2.r13`, `5e.m2.r12`, `5e.m1.r03` |
| `5e.m2.r14` | Représenter une situation de proportionnalité par un tableau ou un graphique. | `coefficient-de-proportionnalite` _(prévue)_ | prolonge `6e.m2.r14`, `5e.m2.r13` |
| `5e.m2.r15` | Reconnaitre une situation de proportionnalité à partir d’un tableau ou d’un graphique. (Reconnaitre graphiquement qu’un nuage de points est ou n’est pas associé à une situation de proportionnalité entre données discrètes.) | `proportionnel-ou-pas` _(prévue)_ | `5e.m2.r12`, `6e.m2.r14` |
| `5e.m2.r16` | Introduire l’expression : « en fonction de » dans des contextes concrets ou mathématiques. | `en-fonction-de` _(prévue)_ | `5e.m2.r12` |
| `5e.m2.r17` | Produire un tableau de valeurs. (Lire et interpréter un tableau de valeurs.) | `en-fonction-de` _(prévue)_ | `5e.m2.r16`, `6e.m2.r04` |
| `5e.m2.r18` | Placer dans un repère orthogonal donné des points correspondant à un tableau de valeurs. | `reperer-et-placer-des-points` _(prévue)_ | `5e.m2.r17`, `5e.m1.r14` |
| `5e.m2.r19` | Lire et interpréter un graphique cartésien donné par une courbe ou un nuage de points. | `lire-un-graphique-cartesien` _(prévue)_ | prolonge `5e.m2.r02`, `5e.m2.r18` |
| `5e.m2.r20` | Traduire la relation de dépendance entre deux grandeurs par un tableau de valeurs à partir d’une formule. | `de-la-formule-au-tableau` _(prévue)_ | `5e.m2.r17`, `5e.m1.r01` |
| `5e.m2.r21` | Produire une formule simple représentant la dépendance de deux grandeurs. | `de-la-formule-au-tableau` _(prévue)_ | prolonge `5e.m1.r34`, `5e.m2.r16` |
| `5e.m2.r22` | Caractériser graphiquement la proportionnalité. | `reconnaitre-la-proportionnalite-sur-un-graphique` _(prévue)_ | `5e.m2.r18`, `5e.m2.r15`, `5e.m2.r19` |

#### Séquence 3 — Grandeurs et mesures — lines on lengths, areas, volumes, units and angle measures from « Espace et géométrie » (Représentation de l’espace, Triangles, Parallélogrammes, Angles) (`5e.m3`)

| item | texte du programme | leçon d’accueil | part de |
|---|---|---|---|
| `5e.m3.r01` | Calculer le volume du cube, du pavé droit, du prisme droit. | `volume-du-pave-et-du-prisme` _(prévue)_ | prolonge `6e.m3.r18`, `5e.m3.r04`, `5e.m1.r30` |
| `5e.m3.r02` | Calculer l’aire du disque, le volume du cylindre de révolution. | `disque-et-cylindre` _(prévue)_ | `5e.m1.r30`, `5e.m3.r01`, `5e.m3.r05`, `5e.m3.r03` |
| `5e.m3.r03` | Connaitre et convertir des unités usuelles (volume et capacité). | `litres-et-centimetres-cubes` _(prévue)_ | prolonge `6e.m3.r16`, `6e.m1.r03`, `5e.m1.r31`, `5e.m3.r01` |
| `5e.m3.r04` | Calculer l’aire d’un triangle. | `hauteurs-et-aire-d-un-triangle` _(prévue)_ | `6e.m3.r15` |
| `5e.m3.r05` | Savoir calculer l’aire d’un parallélogramme et de figures complexes. | `aire-du-parallelogramme` _(prévue)_ | `5e.m3.r04`, `6e.m3.r15` |
| `5e.m3.r06` | Résoudre des problèmes faisant appel à des conversions d’unités de longueur et d’unités d’aires. | `convertir-des-aires-sur-une-carte` _(prévue)_ | prolonge `6e.m3.r14`, `6e.m2.r15`, `5e.m3.r05` |
| `5e.m3.r07` | Savoir qu’un angle droit mesure 90°, qu’un angle plat mesure 180°. (Connaitre les mesures des angles de l’équerre dont dispose l’élève (30° 60° 90° ou 45° 45° 90°).) | `nommer-et-mesurer-des-angles` _(prévue)_ | consolide `6e.m3.r01` |

#### Séquence 4 — Espace et géométrie — Repérage, Représentation de l’espace, Transformations, Angles, Triangles, Parallélogrammes (`5e.m4`)

| item | texte du programme | leçon d’accueil | part de |
|---|---|---|---|
| `5e.m4.r01` | Sur une droite graduée : […] Dans le plan muni d’un repère orthogonal : […] (lire l’abscisse d’un point donné ; ; placer un point d’abscisse donnée. ; lire les coordonnées d’un point donné ; ; placer un point de coordonnées données.) | `reperer-et-placer-des-points` _(prévue)_ | prolonge `5e.m1.r14` |
| `5e.m4.r02` | Caractériser le parallélisme par les angles : angles alternes internes, angles correspondants. | `angles-alternes-internes-et-correspondants` _(prévue)_ | `5e.m4.r03`, `5e.m4.r08` |
| `5e.m4.r03` | Définir le demi-tour, ou symétrie centrale. (Connaitre les propriétés du demi-tour.) | `du-pliage-au-demi-tour` _(prévue)_ | `6e.m4.r05`, `6e.m4.r19` |
| `5e.m4.r04` | Reconnaitre des vues (de dessus, dessous…) d’empilements de cubes. (Dénombrer des cubes dans des empilements.) | `vues-d-empilements-de-cubes` _(prévue)_ | prolonge `6e.m4.r22` |
| `5e.m4.r05` | Construire et mettre en relation différentes représentations en perspectives cavalières des solides suivants : pavé droit, cube, cylindre de révolution, prisme droit. | `perspective-cavaliere` _(prévue)_ | `6e.m4.r21`, `5e.m4.r04` |
| `5e.m4.r06` | Savoir mettre en relation une représentation en perspective cavalière et un patron d’un pavé, d’un prisme droit ou d’un cylindre de révolution. | `patrons-de-solides-droits` _(prévue)_ | `5e.m4.r05`, `6e.m3.r07` |
| `5e.m4.r07` | Reconnaitre et construire le symétrique d’une figure par symétrie axiale, dont l’axe est vertical, horizontal, ou en diagonale sur quadrillage. (Construire le symétrique, par rapport à un axe, d’un point, d’une figure, sur feuille blanche.) | `du-pliage-au-demi-tour` _(prévue)_ | consolide `6e.m4.r20` |
| `5e.m4.r08` | Reconnaitre et citer sur une configuration géométrique des angles : angle plein, plat, nul, droit ; angles opposés par le sommet, adjacents, supplémentaires, aigus, obtus. (Reconnaitre une bissectrice.) | `nommer-et-mesurer-des-angles` _(prévue)_ | prolonge `6e.m4.r12`, `6e.m4.r13` |
| `5e.m4.r09` | Reconnaitre un triangle isocèle, équilatéral ou rectangle à partir d’un schéma codé. | `somme-des-angles-d-un-triangle` _(prévue)_ | consolide `6e.m4.r01`, `6e.m4.r16` |
| `5e.m4.r10` | Connaitre la somme des angles d’un triangle et savoir la démontrer. | `somme-des-angles-d-un-triangle` _(prévue)_ | prolonge `6e.m4.r17`, `5e.m4.r02` |
| `5e.m4.r11` | Construire des triangles à partir de données partielles. | `construire-un-triangle-avec-peu-de-donnees` _(prévue)_ | prolonge `6e.m4.r15`, `5e.m4.r10` |
| `5e.m4.r12` | Connaitre les propriétés des médiatrices et du cercle circonscrit dans le cas de triangles particuliers. | `cercle-circonscrit-a-un-triangle` _(prévue)_ | prolonge `6e.m4.r18`, `5e.m4.r09` |
| `5e.m4.r13` | Définir et tracer les hauteurs dans un triangle. (Savoir que les hauteurs d’un triangle sont concourantes.) | `hauteurs-et-aire-d-un-triangle` _(prévue)_ | `6e.m4.r01` |
| `5e.m4.r14` | Définir et tracer les médianes dans un triangle. | `medianes-et-aires-egales` _(prévue)_ | `6e.m4.r05` |
| `5e.m4.r15` | Démontrer qu’une médiane partage un triangle en deux triangles d’aires égales. | `medianes-et-aires-egales` _(prévue)_ | `5e.m4.r14`, `5e.m3.r04` |
| `5e.m4.r16` | Utiliser ces propriétés dans le cas de triangles particuliers. | `medianes-et-aires-egales` _(prévue)_ | `5e.m4.r13`, `5e.m4.r15`, `5e.m4.r12` |
| `5e.m4.r17` | Reconnaitre en justifiant un quadrilatère, un parallélogramme, un rectangle, un losange, un carré, un trapèze, un pentagone, un hexagone dans des figures complexes. | `rectangle-losange-carre` _(prévue)_ | prolonge `6e.m4.r02`, `5e.m4.r18`, `5e.m4.r20` |
| `5e.m4.r18` | Définir le parallélogramme. (Construire des parallélogrammes.) | `definir-le-parallelogramme` _(prévue)_ | `5e.m4.r02` |
| `5e.m4.r19` | Connaitre les propriétés caractéristiques des côtés opposés et des diagonales. (Utiliser une propriété caractéristique sur les diagonales ou les côtés pour les construire ou donner la nature du quadrilatère.) | `proprietes-du-parallelogramme` _(prévue)_ | `5e.m4.r18`, `5e.m4.r03` |
| `5e.m4.r20` | Définir les parallélogrammes particuliers (rectangle, losange, carré). (Connaitre les propriétés caractéristiques.) | `rectangle-losange-carre` _(prévue)_ | `5e.m4.r19` |

#### Séquence 5 — La pensée informatique (`5e.m5`)

| item | texte du programme | leçon d’accueil | part de |
|---|---|---|---|
| `5e.m5.r01` | Les notions aperçues au cycle 3 sont définies et manipulées avec précision. La notion de variable est vue uniquement à ce stade sous l’angle de la manipulation en lecture d’une donnée saisie. | `entrees-et-sorties-d-un-programme` _(prévue)_ | `5e.m5.r02` |
| `5e.m5.r02` | Manipuler des instructions simples et les séquencer. | `sequencer-des-instructions` _(prévue)_ | prolonge `6e.m5.r02`, `6e.m5.r01` |
| `5e.m5.r03` | Identifier les entrées et sorties d’un programme. | `entrees-et-sorties-d-un-programme` _(prévue)_ | `5e.m5.r02` |
| `5e.m5.r04` | Représenter des formules sous la forme d’une expression informatique dans un langage de programmation par blocs. | `formules-en-blocs` _(prévue)_ | `5e.m5.r03`, `5e.m1.r05`, `5e.m1.r04` |
| `5e.m5.r05` | Calculer la valeur de formules à l’aide d’une suite d’instruction dans un langage de programmation par blocs. | `formules-en-blocs` _(prévue)_ | `5e.m5.r04`, `5e.m1.r01` |
| `5e.m5.r06` | Prévoir la valeur d’une expression informatique avant son exécution. | `formules-en-blocs` _(prévue)_ | `5e.m5.r05` |
| `5e.m5.r07` | Analyser un programme simple donné et modifier ses paramètres. | `boucle-repeter-et-parametres` _(prévue)_ | `5e.m5.r08`, `5e.m5.r02` |
| `5e.m5.r08` | Effectuer une boucle inconditionnelle simple permettant de répéter une séquence linéaire d’instructions un nombre précis de fois. | `boucle-repeter-et-parametres` _(prévue)_ | prolonge `6e.m5.r03`, `5e.m5.r02` |

### Quatrième (`4e`)

#### Séquence 1 — Thème A – Nombres et calculs (`4e.m1`)

| item | texte du programme | leçon d’accueil | part de |
|---|---|---|---|
| `4e.m1.r01` | Il calcule avec les nombres rationnels : addition, soustraction, multiplication, division. | `comparer-et-additionner-des-fractions` _(prévue)_ | `4e.m1.r20`, prolonge `5e.m1.r22`, `5e.m1.r28` |
| `4e.m1.r02` | Il utilise les puissances de 10 d’exposants positifs ou négatifs. | `puissances-de-dix` _(prévue)_ | `4e.m1.r04` |
| `4e.m1.r03` | Il associe, dans le cas des nombres décimaux, écriture décimale, écriture fractionnaire et notation scientifique. | `notation-scientifique` _(prévue)_ | `4e.m1.r02` |
| `4e.m1.r04` | Il utilise les puissances d’exposants strictement positifs d’un nombre pour simplifier l’écriture des produits. | `puissances-d-un-nombre` _(prévue)_ | `4e.m1.r20`, prolonge `5e.m1.r30` |
| `4e.m1.r05` | Il connaît la définition de la racine carrée d’un nombre positif. | `carres-parfaits-et-racine-carree` _(prévue)_ | `4e.m1.r15` |
| `4e.m1.r06` | Il décompose un nombre entier en produit de facteurs premiers. | `casser-un-entier-en-facteurs-premiers` _(prévue)_ | `4e.m1.r29`, `5e.m1.r09` |
| `4e.m1.r07` | Il utilise les nombres premiers inférieurs à 100 pour : reconnaître et produire des fractions égales ; simplifier des fractions. (reconnaître et produire des fractions égales ; simplifier des fractions) | `simplifier-avec-les-nombres-premiers` _(prévue)_ | `4e.m1.r06` |
| `4e.m1.r08` | Il modélise et résout des problèmes simples mettant en jeu les notions de divisibilité et de nombre premier. | `partager-en-paquets-identiques` _(prévue)_ | `4e.m1.r06`, prolonge `5e.m1.r08` |
| `4e.m1.r09` | Il identifie la structure d’une expression littérale (somme, produit). | `structure-d-une-expression` _(prévue)_ | consolide `5e.m1.r36` |
| `4e.m1.r10` | Il utilise la propriété de distributivité simple pour développer un produit, factoriser une somme ou réduire une expression littérale. | `structure-d-une-expression` _(prévue)_ | `4e.m1.r09`, consolide `5e.m1.r37`, `5e.m1.r38` |
| `4e.m1.r11` | Il démontre l’équivalence de deux programmes de calcul. | `programmes-de-calcul-equivalents` _(prévue)_ | `4e.m1.r10`, `5e.m1.r39` |
| `4e.m1.r12` | Il introduit une lettre pour désigner une valeur inconnue et met un problème en équation. | `choisir-une-inconnue` _(prévue)_ | `4e.m1.r13`, prolonge `5e.m1.r41` |
| `4e.m1.r13` | Il résout algébriquement une équation du premier degré. | `resoudre-une-equation` _(prévue)_ | `4e.m1.r31`, `4e.m1.r20`, prolonge `5e.m1.r42` |
| `4e.m1.r14` | Il utilise les préfixes de nano à giga. | `puissances-de-dix` _(prévue)_ | `4e.m1.r02` |
| `4e.m1.r15` | Il utilise les carrés parfaits de 1 à 144. | `carres-parfaits-et-racine-carree` _(prévue)_ | prolonge `5e.m1.r31` |
| `4e.m1.r16` | Il utilise des puissances de 10 pour comparer des nombres. | `notation-scientifique` _(prévue)_ | `4e.m1.r03` |
| `4e.m1.r17` | Il compare, range et encadre des nombres rationnels (positifs ou négatifs). | `comparer-et-additionner-des-fractions` _(prévue)_ | `4e.m1.r21`, `5e.m1.r15`, prolonge `5e.m1.r21` |
| `4e.m1.r18` | Il encadre la racine carrée d’un nombre positif entre deux entiers. | `encadrer-une-racine-carree` _(prévue)_ | `4e.m1.r05`, `4e.m1.r15` |
| `4e.m1.r19` | Il associe à des objets des ordres de grandeur en lien avec d’autres disciplines. | `ordres-de-grandeur` _(prévue)_ | `4e.m1.r16` |
| `4e.m1.r20` | Il effectue avec des nombres décimaux relatifs, des produits et des quotients. | `produit-de-relatifs` _(prévue)_ | `5e.m1.r16` |
| `4e.m1.r21` | Un nombre rationnel est défini comme quotient d’un entier relatif par un entier relatif non nul, ce qui renvoie à la notion de fraction. | `quotient-de-relatifs` _(prévue)_ | `4e.m1.r20`, prolonge `6e.m1.r28` |
| `4e.m1.r22` | Le quotient de deux nombres décimaux peut ne pas être un nombre décimal. | `quotient-de-relatifs` _(prévue)_ | `4e.m1.r21` |
| `4e.m1.r23` | Il utilise l’inverse pour calculer. | `inverse-et-division` _(prévue)_ | `4e.m1.r01` |
| `4e.m1.r24` | Une ou plusieurs démonstrations de calculs fractionnaires sont présentées. Le recours au calcul littéral vient compléter pour tout ou partie des élèves l’utilisation d’exemples à valeurs génériques. | `multiplier-des-fractions` _(prévue)_ | `4e.m1.r01` |
| `4e.m1.r25` | Il résout des problèmes avec des nombres rationnels. | `fractions-en-probleme` _(prévue)_ | `4e.m1.r01`, `4e.m1.r23` |
| `4e.m1.r26` | Il utilise la calculatrice pour déterminer une valeur approchée de la racine carrée d’un nombre positif. | `encadrer-une-racine-carree` _(prévue)_ | `4e.m1.r05` |
| `4e.m1.r27` | Il utilise la racine carrée d’un nombre positif en lien avec des situations géométriques (théorème de Pythagore ; agrandissement, réduction et aires). | `pythagore-calculer-une-longueur` _(prévue)_ | prolonge `4e.m1.r05`, `4e.m1.r26` |
| `4e.m1.r28` | Il utilise les ordres de grandeur pour vérifier ses résultats. | `ordres-de-grandeur` _(prévue)_ | `4e.m1.r19`, consolide `5e.m1.r02` |
| `4e.m1.r29` | Il détermine la liste des nombres premiers inférieurs à 100. | `liste-des-nombres-premiers` _(prévue)_ | `5e.m1.r08` |
| `4e.m1.r30` | Le travail sur les formules est poursuivi, parallèlement à la présentation de la notion d’identité (égalité vraie pour toute valeur des indéterminées). | `programmes-de-calcul-equivalents` _(prévue)_ | `4e.m1.r09`, `5e.m1.r01`, consolide `5e.m1.r35` |
| `4e.m1.r31` | Il teste si un nombre est solution d’une équation. | `resoudre-une-equation` _(prévue)_ | `5e.m1.r01`, prolonge `5e.m1.r35` |

#### Séquence 2 — Thème B – Organisation et gestion de données, fonctions (`4e.m2`)

| item | texte du programme | leçon d’accueil | part de |
|---|---|---|---|
| `4e.m2.r01` | Il lit, interprète et représente des données sous forme de diagrammes circulaires. | `diagramme-circulaire` _(prévue)_ | consolide `5e.m2.r03`, `5e.m2.r04` |
| `4e.m2.r02` | Il calcule et interprète la médiane d’une série de données de petit effectif total. | `mediane-d-une-serie` _(prévue)_ | `5e.m2.r02`, `5e.m2.r06` |
| `4e.m2.r03` | Il utilise le vocabulaire des probabilités : expérience aléatoire, issues, événement, probabilité, événement certain, événement impossible, événement contraire. | `vocabulaire-des-probabilites` _(prévue)_ | prolonge `5e.m2.r08` |
| `4e.m2.r04` | Il reconnaît des événements contraires et s’en sert pour calculer des probabilités. | `evenement-contraire` _(prévue)_ | `4e.m2.r03`, `4e.m2.r05` |
| `4e.m2.r05` | Il calcule des probabilités. | `calculer-une-probabilite` _(prévue)_ | `4e.m2.r03`, prolonge `5e.m2.r10` |
| `4e.m2.r06` | Il reconnaît sur un graphique une situation de proportionnalité ou de non proportionnalité. | `proportionnalite-sur-un-graphique` _(prévue)_ | `5e.m4.r01`, consolide `5e.m2.r15` |
| `4e.m2.r07` | Il calcule une quatrième proportionnelle par la procédure de son choix. | `quatrieme-proportionnelle` _(prévue)_ | prolonge `5e.m2.r13` |
| `4e.m2.r08` | Il utilise une formule liant deux grandeurs dans une situation de proportionnalité. | `formule-de-proportionnalite` _(prévue)_ | `4e.m2.r07`, `4e.m2.r06`, `5e.m2.r13`, `6e.m3.r07` |
| `4e.m2.r09` | Il résout des problèmes en utilisant la proportionnalité dans le cadre de la géométrie. | `agrandir-reduire-une-figure` _(prévue)_ | `4e.m2.r07` |
| `4e.m2.r10` | Il produit une formule littérale représentant la dépendance de deux grandeurs. | `formule-d-une-dependance` _(prévue)_ | `4e.m1.r10`, consolide `5e.m2.r21` |
| `4e.m2.r11` | Il représente la dépendance de deux grandeurs par un graphique. | `representer-une-dependance` _(prévue)_ | `4e.m2.r10`, `5e.m4.r01`, `4e.m2.r06`, `5e.m2.r18` |
| `4e.m2.r12` | Il utilise un graphique représentant la dépendance de deux grandeurs pour lire et interpréter différentes valeurs sur l’axe des abscisses ou l’axe des ordonnées. | `lire-un-graphique` _(prévue)_ | `5e.m4.r01`, consolide `5e.m2.r19` |
| `4e.m2.r13` | Le travail sur les représentations graphiques, le calcul, en particulier celui des effectifs et des fréquences, et l’interprétation des indicateurs de position est poursuivi. | `diagramme-circulaire` _(prévue)_ | consolide `5e.m2.r01`, `5e.m2.r06` |
| `4e.m2.r14` | Il sait que la probabilité d’un événement est un nombre compris entre 0 et 1. | `vocabulaire-des-probabilites` _(prévue)_ | `4e.m2.r03`, consolide `5e.m2.r09` |
| `4e.m2.r15` | Il exprime des probabilités sous diverses formes. | `calculer-une-probabilite` _(prévue)_ | `4e.m2.r05` |
| `4e.m2.r16` | La dépendance de deux grandeurs est traduite par un tableau de valeurs, une formule, un graphique. | `formule-d-une-dependance` _(prévue)_ | `4e.m2.r10`, consolide `5e.m2.r20` |

#### Séquence 3 — Thème C – Grandeurs et mesures (`4e.m3`)

| item | texte du programme | leçon d’accueil | part de |
|---|---|---|---|
| `4e.m3.r01` | Il calcule le volume d’une pyramide, d’un cône. | `volume-pyramide-et-cone` _(prévue)_ | `4e.m3.r07`, `5e.m3.r02`, `5e.m3.r04` |
| `4e.m3.r02` | Des grandeurs produits (par exemple trafic, énergie) et des grandeurs quotients (par exemple vitesse, débit, concentration, masse volumique) sont introduites à travers la résolution de problèmes. | `vitesses-et-debits` _(prévue)_ | `4e.m2.r08` |
| `4e.m3.r03` | Il effectue des conversions d’unités sur des grandeurs composées. | `changer-d-unite-de-vitesse-ou-de-debit` _(prévue)_ | `4e.m3.r02`, `5e.m3.r03` |
| `4e.m3.r04` | Les élèves sont sensibilisés au contrôle de la cohérence des résultats du point de vue des unités des grandeurs composées. | `vitesses-et-debits` _(prévue)_ | `4e.m3.r02` |
| `4e.m3.r05` | Il utilise un rapport d’agrandissement ou de réduction pour calculer, des longueurs, des aires, des volumes. | `effet-d-un-agrandissement` _(prévue)_ | `4e.m2.r09`, `4e.m1.r04` |
| `4e.m3.r06` | Il comprend l’effet d’une translation : conservation du parallélisme, des longueurs, des aires et des angles. | `ce-que-conserve-une-translation` _(prévue)_ | — |
| `4e.m3.r07` | Le lien est fait entre le volume d’une pyramide (respectivement d’un cône) et celui du prisme droit (respectivement du cylindre) construit sur sa base et ayant même hauteur. | `volume-pyramide-et-cone` _(prévue)_ | `5e.m3.r01`, `5e.m3.r02` |
| `4e.m3.r08` | Il construit un agrandissement ou une réduction d’une figure donnée. | `agrandir-reduire-une-figure` _(prévue)_ | `4e.m2.r09` |

#### Séquence 4 — Thème D - Espace et géométrie (`4e.m4`)

| item | texte du programme | leçon d’accueil | part de |
|---|---|---|---|
| `4e.m4.r01` | Il se repère dans un pavé droit. | `se-reperer-dans-un-pave` _(prévue)_ | prolonge `5e.m4.r01`, `4e.m4.r10` |
| `4e.m4.r02` | Il construit et met en relation une représentation en perspective cavalière et un patron d’une pyramide, d’un cône de révolution. | `patrons-de-pyramides-et-de-cones` _(prévue)_ | prolonge `5e.m4.r05` |
| `4e.m4.r03` | Les cas d’égalité des triangles sont présentés et utilisés pour résoudre des problèmes. | `cas-d-egalite-des-triangles` _(prévue)_ | `4e.m4.r12`, `5e.m4.r10` |
| `4e.m4.r04` | Le théorème de Thalès et sa réciproque dans la configuration des triangles emboîtés sont énoncés et utilisés | `thales-triangles-emboites` _(prévue)_ | `4e.m2.r09`, `4e.m3.r05` |
| `4e.m4.r05` | le théorème de Pythagore (plusieurs démonstrations possibles) et sa réciproque. | `pythagore-calculer-une-longueur` _(prévue)_ | `4e.m1.r05` |
| `4e.m4.r06` | La définition du cosinus d’un angle d’un triangle rectangle découle, grâce au théorème de Thalès, de l’indépendance du rapport des longueurs le définissant. | `cosinus-d-un-angle` _(prévue)_ | `4e.m4.r04`, `4e.m4.r05` |
| `4e.m4.r07` | Il transforme une figure par translation. | `translater-une-figure` _(prévue)_ | `5e.m4.r03`, `6e.m4.r20` |
| `4e.m4.r08` | Il identifie des translations dans des frises et des pavages. | `frises-et-pavages` _(prévue)_ | `4e.m4.r07` |
| `4e.m4.r09` | Il mène des raisonnements en utilisant des propriétés des figures, des configurations et de la translation. | `cas-d-egalite-des-triangles` _(prévue)_ | `4e.m4.r03`, `5e.m4.r02`, `5e.m4.r08` |
| `4e.m4.r10` | Il utilise le vocabulaire du repérage : abscisse, ordonnée, altitude. | `se-reperer-dans-un-pave` _(prévue)_ | — |
| `4e.m4.r11` | À partir des connaissances suivantes : […] il met en œuvre et écrit un protocole de construction de figures. (les cas d’égalité des triangles ; le théorème de Thalès et sa réciproque dans la configuration des triangles emboîtés ; le théorème de Pythagore et sa réciproque ; le cosinus d’un angle d’un triangle rectangle ; effet d’une translation : conservation du parallélisme, des longueurs, des aires et des angles) | `protocole-de-construction` _(prévue)_ | `4e.m4.r12`, `4e.m4.r03`, `4e.m4.r05` |
| `4e.m4.r12` | Le lien est fait avec la construction d’un triangle de mesures données (trois longueurs, une longueur et deux angles, deux longueurs et un angle). | `construire-un-triangle` _(prévue)_ | `6e.m3.r01`, consolide `5e.m4.r11` |
| `4e.m4.r13` | […] le lien est alors fait entre translation et parallélogramme. | `translation-et-parallelogramme` _(prévue)_ | `4e.m4.r07`, `5e.m4.r19` |
| `4e.m4.r14` | Il mobilise les connaissances des figures, des configurations et de la translation pour déterminer des grandeurs géométriques. | `ce-que-conserve-une-translation` _(prévue)_ | `4e.m4.r07`, `4e.m3.r06` |

#### Séquence 5 — Thème E – Algorithmique et programmation (`4e.m5`)

| item | texte du programme | leçon d’accueil | part de |
|---|---|---|---|
| `4e.m5.r01` | Il gère le déclenchement d’un script en réponse à un événement. | `lutins-et-evenements` _(prévue)_ | `4e.m5.r02` |
| `4e.m5.r02` | Il écrit une séquence d’instructions (condition « si … alors » et boucle « répéter … fois »). | `conditions-si-alors` _(prévue)_ | `4e.m5.r06` |
| `4e.m5.r03` | Il intègre une variable dans un programme de déplacement, de construction géométrique ou de calcul. | `variables-dans-un-script` _(prévue)_ | `4e.m5.r06`, `5e.m5.r07` |
| `4e.m5.r04` | Il réalise des activités d’algorithmique débranchée. | `ordonner-des-blocs` _(prévue)_ | `6e.m5.r02` |
| `4e.m5.r05` | Il met en ordre et/ou complète des blocs fournis par le professeur pour construire un programme simple sur un logiciel de programmation. | `ordonner-des-blocs` _(prévue)_ | `4e.m5.r04`, consolide `5e.m5.r02` |
| `4e.m5.r06` | Il écrit un script de déplacement ou de construction géométrique utilisant des instructions conditionnelles et/ou la boucle « Répéter … fois ». | `ordonner-des-blocs` _(prévue)_ | `4e.m5.r05`, `5e.m5.r08` |
| `4e.m5.r07` | Il décompose un problème en sous-problèmes et traduit un sous-problème en créant un « bloc-personnalisé ». | `blocs-personnalises-et-boucles` _(prévue)_ | `4e.m5.r03` |
| `4e.m5.r08` | Il construit une figure en créant un motif et en le reproduisant à l’aide d’une boucle. | `blocs-personnalises-et-boucles` _(prévue)_ | prolonge `4e.m5.r06` |
| `4e.m5.r09` | Il utilise simultanément les boucles « Répéter … fois », et « Répéter jusqu’à … » ainsi que les instructions conditionnelles pour réaliser des figures, des programmes de calculs, des déplacements, des simulations d’expérience aléatoire. | `blocs-personnalises-et-boucles` _(prévue)_ | prolonge `4e.m5.r02`, `4e.m2.r05` |
| `4e.m5.r10` | Il écrit plusieurs scripts fonctionnant en parallèle pour gérer des interactions et créer des jeux. | `blocs-personnalises-et-boucles` _(prévue)_ | prolonge `4e.m5.r01` |

### Troisième (`3e`)

#### Séquence 1 — Thème A – Nombres et calculs (`3e.m1`)

| item | texte du programme | leçon d’accueil | part de |
|---|---|---|---|
| `3e.m1.r01` | Il calcule avec les nombres rationnels, notamment dans le cadre de résolution de problèmes. | `calculer-avec-des-fractions` _(prévue)_ | consolide `4e.m1.r01`, `3e.m1.r06` |
| `3e.m1.r02` | Les puissances de base quelconque d’exposants négatifs sont introduites et utilisées pour simplifier des quotients. | `puissances-d-exposant-negatif` _(prévue)_ | prolonge `4e.m1.r04`, `4e.m1.r02` |
| `3e.m1.r03` | Il résout des problèmes avec des puissances, notamment en utilisant la notation scientifique. | `notation-scientifique-en-probleme` _(prévue)_ | consolide `4e.m1.r03`, `3e.m1.r02` |
| `3e.m1.r04` | Il résout des problèmes mettant en jeu des racines carrées. | `racine-carree-en-probleme` _(prévue)_ | prolonge `4e.m1.r05`, `4e.m4.r05` |
| `3e.m1.r05` | Il décompose un nombre entier en produit de facteurs premiers (à la main, à l’aide d’un tableur ou d’un logiciel de programmation). | `decomposer-en-facteurs-premiers` | prolonge `4e.m1.r06` |
| `3e.m1.r06` | Il simplifie une fraction pour la rendre irréductible. | `fraction-irreductible` | `3e.m1.r05`, prolonge `4e.m1.r07`, `3e.m1.r07` |
| `3e.m1.r07` | Il modélise et résout des problèmes mettant en jeu la divisibilité (engrenages, conjonction de phénomènes…). | `trouver-le-pgcd` | `3e.m1.r05`, prolonge `4e.m1.r08` |
| `3e.m1.r08` | Le travail sur les expressions littérales est consolidé avec des transformations d’expressions, des programmes de calcul, des mises en équations, des fonctions… | `prouver-avec-le-calcul-litteral` _(prévue)_ | consolide `4e.m1.r11`, `3e.m1.r10` |
| `3e.m1.r09` | Il détermine l’opposé d’une expression littérale. | `oppose-d-une-expression` _(prévue)_ | `4e.m1.r10` |
| `3e.m1.r10` | La double distributivité est abordée. Le lien est fait avec la simple distributivité. | `double-distributivite` _(prévue)_ | prolonge `4e.m1.r10` |
| `3e.m1.r11` | Il développe (par simple et double distributivités), factorise, réduit des expressions algébriques simples. | `double-distributivite` _(prévue)_ | consolide `4e.m1.r10`, `3e.m1.r10`, `3e.m1.r09`, `4e.m1.r09` |
| `3e.m1.r12` | Il factorise une expression du type a² - b² et développe des expression du type (a + b)(a - b). | `difference-de-deux-carres` _(prévue)_ | `3e.m1.r10` |
| `3e.m1.r13` | Il résout algébriquement différents types d’équations : équation du premier degré. | `mettre-un-probleme-en-equation` _(prévue)_ | `4e.m1.r12`, consolide `4e.m1.r13`, `3e.m1.r11` |
| `3e.m1.r14` | Annulation d’un produit (démonstration possible par disjonction de cas). | `equation-produit-nul` _(prévue)_ | `3e.m1.r13`, `3e.m1.r11`, `3e.m1.r12` |
| `3e.m1.r15` | Il résout algébriquement différents types d’équations : équations de la forme x² = a sur des exemples simples. | `equation-x-carre-egal-a` _(prévue)_ | `4e.m1.r05`, `3e.m1.r14` |

#### Séquence 2 — Thème B – Organisation et gestion de données, fonctions (`3e.m2`)

| item | texte du programme | leçon d’accueil | part de |
|---|---|---|---|
| `3e.m2.r01` | Il calcule et interprète l’étendue d’une série présentée sous forme de données brutes, d’un tableau, d’un diagramme en bâtons, d’un diagramme circulaire ou d’un histogramme. | `etendue-d-une-serie` _(prévue)_ | `5e.m2.r02`, `4e.m2.r01` |
| `3e.m2.r02` | Il lit, interprète et représente des données sous forme d’histogrammes pour des classes de même amplitude. | `histogramme` _(prévue)_ | prolonge `5e.m2.r03` |
| `3e.m2.r03` | Le travail sur les représentations graphiques, le calcul, en particulier celui des effectifs et des fréquences, et l’interprétation des indicateurs de position est consolidé. | `etendue-d-une-serie` _(prévue)_ | consolide `4e.m2.r02`, `5e.m2.r01`, `5e.m2.r06` |
| `3e.m2.r04` | À partir de dénombrements, il calcule des probabilités pour des expériences aléatoires simples à une ou deux épreuves. | `probabilite-une-epreuve` _(prévue)_ | prolonge `4e.m2.r05`, `4e.m2.r03` |
| `3e.m2.r05` | Dans des cas très simples, il est cependant possible d’introduire des expériences à deux épreuves. Les dénombrements s’appuient alors uniquement sur des tableaux à double entrée, la notion d’arbre ne figurant pas au programme. | `probabilite-deux-epreuves` _(prévue)_ | `3e.m2.r04`, `4e.m2.r04` |
| `3e.m2.r06` | Il fait le lien entre stabilisation des fréquences et probabilités. | `frequence-et-probabilite` _(prévue)_ | `3e.m2.r04`, `3e.m2.r03` |
| `3e.m2.r07` | Il utilise le lien entre pourcentage d’évolution et coefficient multiplicateur. | `pourcentage-d-evolution` _(prévue)_ | `5e.m2.r04`, `4e.m2.r07` |
| `3e.m2.r08` | Il modélise une situation de proportionnalité à l’aide d’une fonction linéaire. | `fonction-lineaire` _(prévue)_ | prolonge `4e.m2.r08`, `3e.m2.r15` |
| `3e.m2.r09` | Il résout des problèmes en utilisant la proportionnalité dans le cadre de la géométrie. | `triangles-semblables` | prolonge `4e.m2.r09` |
| `3e.m2.r10` | Il utilise les notations et le vocabulaire fonctionnels. | `notion-de-fonction` _(prévue)_ | prolonge `4e.m2.r10`, `5e.m1.r01` |
| `3e.m2.r11` | Il détermine, à partir de tous les modes de représentation, l’image d’un nombre. | `notion-de-fonction` _(prévue)_ | `3e.m2.r10`, `5e.m1.r01` |
| `3e.m2.r12` | Il passe d’un mode de représentation d’une fonction à un autre. | `lire-une-fonction` _(prévue)_ | `3e.m2.r10`, `4e.m2.r11`, `5e.m4.r01` |
| `3e.m2.r13` | Il détermine un antécédent à partir d’une représentation graphique ou d’un tableau de valeurs d’une fonction. | `lire-une-fonction` _(prévue)_ | prolonge `4e.m2.r12`, `3e.m2.r10` |
| `3e.m2.r14` | Il détermine de manière algébrique l’antécédent par une fonction, dans des cas se ramenant à la résolution d’une équation du premier degré. | `antecedent-par-le-calcul` _(prévue)_ | `3e.m1.r13`, `3e.m2.r10`, `3e.m1.r14` |
| `3e.m2.r15` | Il représente graphiquement une fonction linéaire […]. | `fonction-lineaire` _(prévue)_ | `3e.m2.r10`, `5e.m4.r01`, `4e.m2.r06` |
| `3e.m2.r16` | Il représente graphiquement […] une fonction affine. | `fonction-affine` _(prévue)_ | prolonge `3e.m2.r15` |
| `3e.m2.r17` | Il interprète les paramètres d’une fonction affine suivant l’allure de sa courbe représentative. | `fonction-affine` _(prévue)_ | `3e.m2.r16` |
| `3e.m2.r18` | Il modélise un phénomène continu par une fonction. | `modeliser-avec-une-fonction` _(prévue)_ | `3e.m2.r12`, `4e.m2.r10` |
| `3e.m2.r19` | Il résout des problèmes modélisés par des fonctions en utilisant un ou plusieurs modes de représentation. | `modeliser-avec-une-fonction` _(prévue)_ | `3e.m2.r11`, `3e.m2.r13`, `3e.m2.r14`, `3e.m2.r16` |

#### Séquence 3 — Thème C – Grandeurs et mesures (`3e.m3`)

| item | texte du programme | leçon d’accueil | part de |
|---|---|---|---|
| `3e.m3.r01` | Il calcule le volume d’une boule. | `volume-boule-et-assemblages` _(prévue)_ | prolonge `4e.m3.r01`, `4e.m1.r04` |
| `3e.m3.r02` | Il calcule les volumes d’assemblages de solides étudiés au cours du cycle. | `volume-boule-et-assemblages` _(prévue)_ | `3e.m3.r01`, `4e.m3.r01`, `5e.m3.r01`, `5e.m3.r02` |
| `3e.m3.r03` | Il mène des calculs sur des grandeurs mesurables, notamment des grandeurs composées, et exprime les résultats dans les unités adaptées. | `grandeurs-composees` _(prévue)_ | consolide `4e.m3.r02` |
| `3e.m3.r04` | Il résout des problèmes utilisant les conversions d’unités sur des grandeurs composées. | `conversions-grandeurs-composees` _(prévue)_ | consolide `4e.m3.r03`, `4e.m1.r02` |
| `3e.m3.r05` | Il vérifie la cohérence des résultats du point de vue des unités pour les calculs de grandeurs simples ou composées. | `grandeurs-composees` _(prévue)_ | consolide `4e.m3.r04` |
| `3e.m3.r06` | Il calcule des grandeurs géométriques (longueurs, aires et volumes) en utilisant les transformations (symétries, rotations, translations, homothétie). | `rotation` _(prévue)_ | prolonge `4e.m3.r06` |
| `3e.m3.r07` | Il résout des problèmes en utilisant la proportionnalité en géométrie dans le cadre de certaines configurations ou transformations (agrandissement, réduction, triangles semblables, homothéties). | `effet-d-une-homothetie` _(prévue)_ | prolonge `4e.m3.r05`, `3e.m2.r09` |

#### Séquence 4 — Thème D - Espace et géométrie (`3e.m4`)

| item | texte du programme | leçon d’accueil | part de |
|---|---|---|---|
| `3e.m4.r01` | Il se repère sur une sphère (latitude, longitude). | `se-reperer-sur-une-sphere` _(prévue)_ | prolonge `4e.m4.r01` |
| `3e.m4.r02` | Il construit et met en relation différentes représentations des solides étudiés au cours du cycle (représentations en perspective cavalière, vues de face, de dessus, en coupe, patrons) et leurs sections planes. | `representations-des-solides` _(prévue)_ | prolonge `4e.m4.r02` |
| `3e.m4.r03` | Un logiciel de géométrie est utilisé pour visualiser des solides et leurs sections planes. | `sections-planes` _(prévue)_ | `3e.m4.r02`, `4e.m3.r05` |
| `3e.m4.r04` | Les triangles semblables : une définition et une propriété caractéristique. | `triangles-semblables` | `4e.m2.r07`, `4e.m4.r03`, `5e.m4.r02` |
| `3e.m4.r05` | Le théorème de Thalès et sa réciproque dans la configuration du papillon sont énoncés et utilisés (démonstration possible, utilisant une symétrie centrale pour se ramener à la configuration étudiée en quatrième). | `thales-configuration-papillon` | prolonge `4e.m4.r04`, `5e.m4.r03` |
| `3e.m4.r06` | Il utilise les lignes trigonométriques dans un triangle rectangle pour calculer des longueurs ou des mesures d’angles. | `cosinus-sinus-tangente` _(prévue)_ | prolonge `4e.m4.r06`, `4e.m4.r05` |
| `3e.m4.r07` | Les élèves transforment (à la main ou à l’aide d’un logiciel) une figure par rotation […]. Le lien est fait entre angle et rotation | `rotation` _(prévue)_ | prolonge `4e.m4.r07`, `6e.m3.r01` |
| `3e.m4.r08` | Les élèves transforment (à la main ou à l’aide d’un logiciel) une figure par […] homothétie (de rapport positif ou négatif). Le lien est fait […] entre le théorème de Thalès et les homothéties. | `homothetie` _(prévue)_ | `4e.m3.r05`, `5e.m4.r03`, `3e.m4.r05` |
| `3e.m4.r09` | Il identifie des rotations et des homothéties dans des frises, des pavages et des rosaces. | `frises-pavages-rosaces` _(prévue)_ | prolonge `4e.m4.r08`, `3e.m4.r07`, `3e.m4.r08` |
| `3e.m4.r10` | Il mobilise les connaissances des figures, des configurations, de la rotation et de l’homothétie pour déterminer des grandeurs géométriques. | `demontrer-en-geometrie` _(prévue)_ | prolonge `4e.m4.r09`, `3e.m4.r05`, `3e.m4.r04`, `3e.m4.r07`, `3e.m4.r08` |

#### Séquence 5 — Thème E – Algorithmique et programmation (`3e.m5`)

| item | texte du programme | leçon d’accueil | part de |
|---|---|---|---|
| `3e.m5.r01` | Il décompose un problème en sous-problèmes et traduit un sous-problème en créant un « bloc-personnalisé ». | `programmer-des-blocs-personnalises` _(prévue)_ | `4e.m5.r02` |
| `3e.m5.r02` | Il construit une figure en créant un motif et en le reproduisant à l’aide d’une boucle. | `programmer-des-blocs-personnalises` _(prévue)_ | prolonge `4e.m5.r02`, `3e.m5.r01` |
| `3e.m5.r03` | Il utilise simultanément les boucles « Répéter … fois » et « Répéter jusqu’à … » ainsi que les instructions conditionnelles pour réaliser des figures, des programmes de calculs, des déplacements, des simulations d’expérience aléatoire. | `boucles-et-conditions` _(prévue)_ | prolonge `4e.m5.r02`, `4e.m5.r03`, `3e.m2.r06` |
| `3e.m5.r04` | Il écrit plusieurs scripts fonctionnant en parallèle pour gérer des interactions et créer des jeux. | `scripts-en-parallele` _(prévue)_ | prolonge `4e.m5.r01` |

## 3. Les leçons et leurs items

### Sixième

| # | leçon | statut | items |
|---:|---|---|---|
| 1 | `lire-et-ecrire-les-grands-nombres` — Les grands nombres, jusqu’aux milliards | prévue | `6e.m1.r05` `6e.m1.r04` |
| 2 | `fractions-decimales-et-ecriture-a-virgule` — Dixièmes, centièmes, millièmes : la virgule | prévue | `6e.m1.r01` `6e.m1.r02` `6e.m1.r06` `6e.m1.r04` |
| 3 | `placer-et-comparer-des-decimaux` — Placer et comparer des nombres décimaux | prévue | `6e.m1.r09` `6e.m1.r10` |
| 4 | `encadrer-et-arrondir-un-decimal` — Encadrer et arrondir un nombre décimal | prévue | `6e.m1.r13` `6e.m1.r11` |
| 5 | `bilan-nombres-entiers-et-decimaux` — Bilan — Nombres entiers et nombres décimaux | synthèse | — |
| 6 | `tracer-des-perpendiculaires-et-des-paralleles` — Angles droits, perpendiculaires et parallèles | prévue | `6e.m4.r01` |
| 7 | `distance-et-milieu-d-un-segment` — Distance entre deux points et milieu d’un segment | prévue | `6e.m4.r04` `6e.m4.r05` `6e.m3.r04` |
| 8 | `cercle-et-disque` — Le cercle et le disque, des points à la même distance | prévue | `6e.m4.r06` `6e.m4.r07` `6e.m4.r08` |
| 9 | `bilan-droites-distances-et-cercles` — Bilan — Droites, distances et cercles | synthèse | — |
| 10 | `additionner-et-soustraire-des-decimaux` — Additionner et soustraire des décimaux | prévue | `6e.m1.r14` |
| 11 | `multiplier-par-10-ou-par-0-1` — Multiplier par 10, 100, 1 000 et par 0,1, 0,01, 0,001 | prévue | `6e.m1.r03` `6e.m1.r15` |
| 12 | `multiplier-deux-decimaux` — Multiplier deux nombres décimaux | prévue | `6e.m1.r16` `6e.m1.r17` |
| 13 | `problemes-de-multiplication-et-priorites` — Problèmes de multiplication et calculs enchaînés | prévue | `6e.m1.r18` |
| 14 | `bilan-additionner-et-multiplier-des-decimaux` — Bilan — Additionner et multiplier des décimaux | synthèse | — |
| 15 | `mesurer-et-construire-un-angle` — Mesurer et construire un angle au rapporteur | prévue | `6e.m3.r01` |
| 16 | `nommer-et-classer-les-angles` — Nommer et classer les angles | prévue | `6e.m4.r12` |
| 17 | `angles-opposes-adjacents-supplementaires` — Angles adjacents, opposés par le sommet, supplémentaires | prévue | `6e.m4.r12` |
| 18 | `bissectrice-d-un-angle` — La bissectrice d’un angle | prévue | `6e.m4.r13` `6e.m4.r14` |
| 19 | `bilan-les-angles-et-la-bissectrice` — Bilan — Les angles | synthèse | — |
| 20 | `poser-une-division-euclidienne` — La division euclidienne | prévue | `6e.m1.r21` `6e.m1.r26` |
| 21 | `problemes-de-division-euclidienne` — Problèmes de partage et de paquets | prévue | `6e.m1.r22` |
| 22 | `poser-une-division-decimale` — Diviser un décimal par un entier | prévue | `6e.m1.r19` `6e.m1.r20` |
| 23 | `bilan-division-euclidienne-et-division-decimale` — Bilan — Diviser des entiers et des décimaux | synthèse | — |
| 24 | `reconnaitre-une-situation-de-proportionnalite` — Reconnaître une situation de proportionnalité | prévue | `6e.m2.r09` `6e.m2.r10` `6e.m2.r11` `6e.m2.r12` |
| 25 | `resoudre-un-probleme-de-proportionnalite` — Résoudre un problème de proportionnalité | prévue | `6e.m2.r13` |
| 26 | `tableau-de-proportionnalite` — Le tableau de proportionnalité | prévue | `6e.m2.r14` |
| 27 | `utiliser-une-echelle-graphique` — Lire un plan avec une échelle graphique | prévue | `6e.m2.r15` |
| 28 | `bilan-proportionnalite-et-echelles` — Bilan — La proportionnalité | synthèse | — |
| 29 | `convertir-des-longueurs` — Les unités de longueur | prévue | `6e.m3.r02` `6e.m3.r03` |
| 30 | `perimetre-du-disque` — Le périmètre d’un disque et le nombre π | prévue | `6e.m3.r05` `6e.m3.r06` `6e.m3.r07` |
| 31 | `perimetre-de-figures-composees` — Périmètres de figures composées | prévue | `6e.m3.r08` `6e.m3.r09` |
| 32 | `comparer-et-mesurer-des-aires` — Comparer et mesurer des aires | prévue | `6e.m3.r10` `6e.m3.r11` `6e.m3.r12` |
| 33 | `aire-du-rectangle-et-du-carre` — L’aire du rectangle et du carré | prévue | `6e.m3.r15` |
| 34 | `convertir-des-aires` — Convertir des aires | prévue | `6e.m3.r13` `6e.m3.r14` |
| 35 | `bilan-perimetres-et-aires` — Bilan — Périmètres et aires | synthèse | — |
| 36 | `fraction-et-division` — Une fraction, c’est une division | prévue | `6e.m1.r23` `6e.m1.r28` `6e.m1.r25` |
| 37 | `completer-une-multiplication-a-trou` — Le nombre qui manque : b × … = a | prévue | `6e.m1.r29` `6e.m1.r32` `6e.m1.r12` |
| 38 | `placer-des-fractions-sur-une-demi-droite` — Graduer et placer des fractions | prévue | `6e.m1.r30` `6e.m1.r31` |
| 39 | `bilan-fractions-et-quotients` — Bilan — Fractions et quotients | synthèse | — |
| 40 | `mediatrice-d-un-segment` — La médiatrice d’un segment | prévue | `6e.m4.r09` `6e.m4.r10` |
| 41 | `problemes-de-mediatrice` — Trouver un point à égale distance | prévue | `6e.m4.r11` |
| 42 | `construire-un-triangle-de-mesures-donnees` — Construire un triangle | prévue | `6e.m4.r15` |
| 43 | `angles-d-un-triangle-et-angle-plat` — La somme des angles d’un triangle | prévue | `6e.m4.r17` |
| 44 | `angles-des-triangles-particuliers` — Les angles des triangles particuliers | prévue | `6e.m4.r16` |
| 45 | `mediatrices-concourantes-d-un-triangle` — Le cercle qui passe par les trois sommets | prévue | `6e.m4.r18` |
| 46 | `bilan-mediatrice-et-triangles` — Bilan — Médiatrice et triangles | synthèse | — |
| 47 | `prendre-une-fraction-d-un-nombre` — Prendre une fraction d’un nombre | prévue | `6e.m1.r27` `6e.m1.r33` |
| 48 | `ecrire-des-fractions-egales` — Des fractions égales | prévue | `6e.m1.r34` `6e.m1.r26` |
| 49 | `ranger-des-fractions-et-des-nombres-mixtes` — Comparer et ranger des fractions | prévue | `6e.m1.r35` `6e.m1.r08` |
| 50 | `additionner-et-soustraire-des-fractions-simples` — Additionner et soustraire des fractions | prévue | `6e.m1.r36` `6e.m1.r24` |
| 51 | `multiplier-une-fraction-par-un-entier` — Fraction fois entier, et problèmes de fractions | prévue | `6e.m1.r37` `6e.m1.r38` |
| 52 | `lire-et-appliquer-un-pourcentage` — Les pourcentages | prévue | `6e.m1.r07` `6e.m1.r39` `6e.m1.r40` `6e.m1.r41` `6e.m1.r08` |
| 53 | `bilan-fractions-et-pourcentages` — Bilan — Calculer avec des fractions et des pourcentages | synthèse | — |
| 54 | `trouver-les-axes-de-symetrie` — Les axes de symétrie d’une figure | prévue | `6e.m4.r03` |
| 55 | `symetrique-d-un-point` — Le symétrique d’un point | prévue | `6e.m4.r19` |
| 56 | `construire-le-symetrique-d-une-figure` — Construire le symétrique d’une figure | prévue | `6e.m4.r20` |
| 57 | `quadrilateres-particuliers` — Rectangle, carré, losange | prévue | `6e.m4.r02` `6e.m4.r03` |
| 58 | `bilan-symetrie-par-rapport-a-une-droite` — Bilan — La symétrie axiale | synthèse | — |
| 59 | `lire-et-construire-des-diagrammes` — Lire un tableau, un diagramme, une courbe | prévue | `6e.m2.r01` |
| 60 | `recueillir-des-donnees-dans-un-tableau` — Enquêter et ranger des données dans un tableau | prévue | `6e.m2.r02` `6e.m2.r03` `6e.m2.r04` |
| 61 | `filtrer-les-donnees-d-un-tableau` — Choisir en filtrant un tableau | prévue | `6e.m2.r05` |
| 62 | `echelle-des-probabilites` — Du certain à l’impossible : l’échelle des probabilités | prévue | `6e.m2.r06` |
| 63 | `calculer-une-probabilite-simple` — Calculer une probabilité | prévue | `6e.m2.r07` |
| 64 | `comparer-frequence-et-probabilite` — Le hasard à l’épreuve : répéter une expérience | prévue | `6e.m2.r08` |
| 65 | `bilan-donnees-tableaux-et-hasard` — Bilan — Données et probabilités | synthèse | — |
| 66 | `calculer-un-horaire-ou-une-duree` — Calculer un horaire ou une durée | prévue | `6e.m3.r19` `6e.m3.r20` `6e.m3.r21` |
| 67 | `convertir-des-durees` — Convertir des durées | prévue | `6e.m3.r23` `6e.m3.r22` |
| 68 | `trajets-a-vitesse-constante` — Voyager à vitesse constante | prévue | `6e.m3.r22` `6e.m2.r13` |
| 69 | `bilan-horaires-et-durees` — Bilan — Horaires et durées | synthèse | — |
| 70 | `schematiser-un-probleme-en-barres` — Représenter un problème par des barres | prévue | `6e.m1.r42` |
| 71 | `trouver-des-nombres-inconnus` — Plusieurs nombres inconnus | prévue | `6e.m1.r42` `6e.m1.r29` |
| 72 | `motifs-qui-grandissent` — Des motifs qui grandissent | prévue | `6e.m1.r43` |
| 73 | `bilan-schemas-en-barres-et-motifs` — Bilan — Problèmes à nombres inconnus | synthèse | — |
| 74 | `reconnaitre-les-solides` — Reconnaître les solides | prévue | `6e.m4.r21` |
| 75 | `volume-en-centimetres-cubes` — Le volume en centimètres cubes | prévue | `6e.m3.r16` `6e.m3.r17` `6e.m3.r18` |
| 76 | `vues-d-un-assemblage-de-cubes` — Un assemblage de cubes vu de face, de dessus, de côté | prévue | `6e.m4.r22` |
| 77 | `patron-et-perspective-du-pave` — Patron et perspective d’un pavé droit | prévue | `6e.m4.r22` `6e.m4.r21` |
| 78 | `bilan-solides-cubes-et-volumes` — Bilan — Solides et volumes | synthèse | — |
| 79 | `instructions-et-sequences` — Instructions et séquences | prévue | `6e.m5.r01` `6e.m5.r02` |
| 80 | `repeter-une-sequence` — Répéter une séquence d’instructions | prévue | `6e.m5.r03` |
| 81 | `programmer-un-chemin` — Programmer un chemin | prévue | `6e.m5.r04` |
| 82 | `bilan-instructions-sequences-et-chemins` — Bilan — Premiers pas en programmation | synthèse | — |

### Cinquième

| # | leçon | statut | items |
|---:|---|---|---|
| 1 | `priorites-operatoires` — Qui calcule en premier ? Les priorités opératoires | prévue | `5e.m1.r04` `5e.m1.r05` `5e.m1.r06` |
| 2 | `distributivite-pour-calculer-vite` — La distributivité pour calculer vite | prévue | `5e.m1.r07` |
| 3 | `diviser-par-un-decimal` — Diviser par un nombre décimal | prévue | `5e.m1.r03` `5e.m1.r02` |
| 4 | `multiples-diviseurs-division-euclidienne` — Multiple, diviseur, divisible : trois façons de dire la même chose | prévue | `5e.m1.r08` |
| 5 | `criteres-par-3-et-9-et-diviseurs` — Les critères par 3 et par 9, et la liste des diviseurs | prévue | `5e.m1.r09` `5e.m1.r10` |
| 6 | `bilan-operations-et-divisibilite` — Bilan — Opérations, multiples et diviseurs | synthèse | — |
| 7 | `du-pliage-au-demi-tour` — Du pliage au demi-tour | prévue | `5e.m4.r03` `5e.m4.r07` |
| 8 | `ce-que-conserve-le-demi-tour` — Ce que conserve le demi-tour | prévue | `5e.m4.r03` |
| 9 | `nommer-et-mesurer-des-angles` — Angles voisins, angles opposés : nommer les angles d’une figure | prévue | `5e.m4.r08` `5e.m3.r07` |
| 10 | `angles-alternes-internes-et-correspondants` — Deux parallèles et une sécante | prévue | `5e.m4.r02` |
| 11 | `prouver-que-deux-droites-sont-paralleles` — Prouver que deux droites sont parallèles | prévue | `5e.m4.r02` |
| 12 | `bilan-demi-tour-et-angles` — Bilan — Demi-tour et angles | synthèse | — |
| 13 | `ecritures-d-une-fraction` — Un nombre, plusieurs écritures | prévue | `5e.m1.r26` `5e.m1.r25` `5e.m1.r27` `5e.m1.r29` |
| 14 | `comparer-des-fractions` — Comparer des fractions | prévue | `5e.m1.r21` |
| 15 | `additionner-des-fractions` — Additionner et soustraire des fractions | prévue | `5e.m1.r22` `5e.m1.r24` |
| 16 | `problemes-de-fractions-en-barres` — Des problèmes de parts avec des barres | prévue | `5e.m1.r23` `5e.m1.r28` |
| 17 | `bilan-fractions-ecrire-comparer-additionner` — Bilan — Fractions : écrire, comparer, additionner | synthèse | — |
| 18 | `somme-des-angles-d-un-triangle` — Pourquoi 180° ? La somme des angles d’un triangle | prévue | `5e.m4.r10` `5e.m4.r09` |
| 19 | `construire-un-triangle-avec-peu-de-donnees` — Construire un triangle avec peu de données | prévue | `5e.m4.r11` |
| 20 | `cercle-circonscrit-a-un-triangle` — Le cercle qui passe par les trois sommets | prévue | `5e.m4.r12` |
| 21 | `hauteurs-et-aire-d-un-triangle` — Hauteurs et aire d’un triangle | prévue | `5e.m3.r04` `5e.m4.r13` |
| 22 | `medianes-et-aires-egales` — Les médianes partagent en aires égales | prévue | `5e.m4.r14` `5e.m4.r15` `5e.m4.r16` |
| 23 | `bilan-triangles-et-droites-remarquables` — Bilan — Triangles : angles, constructions, droites remarquables | synthèse | — |
| 24 | `effectifs-et-frequences` — Enquêter et compter : effectifs et fréquences | prévue | `5e.m2.r05` `5e.m2.r01` |
| 25 | `lire-et-representer-des-donnees` — Lire, critiquer et construire un diagramme | prévue | `5e.m2.r02` `5e.m2.r03` |
| 26 | `moyenne-d-une-serie` — La moyenne d’une série | prévue | `5e.m2.r06` |
| 27 | `experiences-aleatoires-et-evenements` — Le hasard : expériences, issues, évènements | prévue | `5e.m2.r07` `5e.m2.r08` `5e.m2.r09` |
| 28 | `une-chance-sur-quatre` — Une chance sur quatre : attribuer une probabilité | prévue | `5e.m2.r10` |
| 29 | `repeter-une-experience-aleatoire` — Lancer vingt fois : fréquences et hasard | prévue | `5e.m2.r11` |
| 30 | `bilan-donnees-et-hasard` — Bilan — Données et hasard | synthèse | — |
| 31 | `decouvrir-les-nombres-relatifs` — Au-dessous de zéro : les nombres relatifs | prévue | `5e.m1.r11` `5e.m1.r13` `5e.m1.r14` `5e.m1.r12` |
| 32 | `comparer-des-nombres-relatifs` — Comparer et ranger des nombres relatifs | prévue | `5e.m1.r15` |
| 33 | `additionner-des-relatifs` — Additionner des nombres relatifs | prévue | `5e.m1.r16` |
| 34 | `soustraire-des-relatifs` — Soustraire un nombre relatif | prévue | `5e.m1.r17` `5e.m1.r18` |
| 35 | `enchainer-additions-et-soustractions-de-relatifs` — Des suites d’additions et de soustractions | prévue | `5e.m1.r19` `5e.m1.r18` `5e.m1.r20` |
| 36 | `bilan-nombres-relatifs-et-sommes` — Bilan — Nombres relatifs | synthèse | — |
| 37 | `definir-le-parallelogramme` — Le parallélogramme : des côtés opposés parallèles | prévue | `5e.m4.r18` |
| 38 | `proprietes-du-parallelogramme` — Diagonales et côtés : les propriétés du parallélogramme | prévue | `5e.m4.r19` |
| 39 | `rectangle-losange-carre` — Rectangle, losange, carré : des parallélogrammes particuliers | prévue | `5e.m4.r20` `5e.m4.r17` |
| 40 | `aire-du-parallelogramme` — Aire du parallélogramme et de figures complexes | prévue | `5e.m3.r05` `5e.m4.r17` |
| 41 | `convertir-des-aires-sur-une-carte` — Unités d’aire et cartes à l’échelle | prévue | `5e.m3.r06` |
| 42 | `bilan-parallelogrammes-et-aires` — Bilan — Parallélogrammes et aires | synthèse | — |
| 43 | `carre-et-cube-d-un-nombre` — Carré et cube d’un nombre | prévue | `5e.m1.r30` `5e.m1.r31` |
| 44 | `motifs-et-formules` — Des motifs qui grandissent : écrire une formule | prévue | `5e.m1.r33` `5e.m1.r34` |
| 45 | `valeur-d-une-expression-avec-puissances` — Remplacer la lettre : la valeur d’une expression | prévue | `5e.m1.r01` `5e.m1.r32` |
| 46 | `developper-et-factoriser-avec-k` — Développer et factoriser avec k(a + b) | prévue | `5e.m1.r36` `5e.m1.r37` |
| 47 | `reduire-une-expression-litterale` — Réduire une expression littérale | prévue | `5e.m1.r38` |
| 48 | `conjecturer-puis-demontrer` — Conjecturer, puis démontrer avec des lettres | prévue | `5e.m1.r39` `5e.m1.r40` |
| 49 | `bilan-puissances-et-calcul-litteral` — Bilan — Puissances et calcul littéral | synthèse | — |
| 50 | `proportionnel-ou-pas` — Proportionnel ou pas ? | prévue | `5e.m2.r12` `5e.m2.r15` |
| 51 | `coefficient-de-proportionnalite` — Le coefficient : prix unitaire et échelle | prévue | `5e.m2.r13` `5e.m2.r14` |
| 52 | `vitesse-moyenne-et-durees` — Vitesse moyenne et durées | prévue | `5e.m2.r13` |
| 53 | `proportions-et-pourcentages` — Proportions et pourcentages | prévue | `5e.m2.r04` |
| 54 | `bilan-proportionnalite-et-pourcentages` — Bilan — Proportionnalité et pourcentages | synthèse | — |
| 55 | `tester-une-egalite` — Vraie ou fausse ? Tester une égalité | prévue | `5e.m1.r35` |
| 56 | `nombre-cache-et-lettre-inconnue` — Le nombre caché : mettre en équation | prévue | `5e.m1.r41` |
| 57 | `resoudre-par-operation-inverse` — Résoudre x + b = c et ax = c | prévue | `5e.m1.r42` |
| 58 | `problemes-et-equations-simples` — Résoudre un problème avec une équation | prévue | `5e.m1.r41` `5e.m1.r42` |
| 59 | `bilan-premieres-equations` — Bilan — Premières équations | synthèse | — |
| 60 | `en-fonction-de` — Une grandeur en fonction d’une autre | prévue | `5e.m2.r16` `5e.m2.r17` |
| 61 | `de-la-formule-au-tableau` — D’une formule à un tableau de valeurs | prévue | `5e.m2.r21` `5e.m2.r20` |
| 62 | `reperer-et-placer-des-points` — Se repérer dans le plan et placer des points | prévue | `5e.m4.r01` `5e.m2.r18` |
| 63 | `lire-un-graphique-cartesien` — Lire et interpréter un graphique | prévue | `5e.m2.r19` |
| 64 | `reconnaitre-la-proportionnalite-sur-un-graphique` — Proportionnalité et graphique | prévue | `5e.m2.r22` `5e.m2.r14` `5e.m2.r15` |
| 65 | `bilan-grandeurs-en-fonction` — Bilan — Une grandeur en fonction d’une autre | synthèse | — |
| 66 | `vues-d-empilements-de-cubes` — Vues d’un empilement de cubes | prévue | `5e.m4.r04` |
| 67 | `perspective-cavaliere` — La perspective cavalière | prévue | `5e.m4.r05` |
| 68 | `patrons-de-solides-droits` — Patrons du pavé, du prisme et du cylindre | prévue | `5e.m4.r06` |
| 69 | `volume-du-pave-et-du-prisme` — Volume du cube, du pavé et du prisme droit | prévue | `5e.m3.r01` `5e.m4.r04` |
| 70 | `litres-et-centimetres-cubes` — Litres et centimètres cubes | prévue | `5e.m3.r03` |
| 71 | `disque-et-cylindre` — Aire du disque et volume du cylindre | prévue | `5e.m3.r02` |
| 72 | `bilan-solides-et-volumes` — Bilan — Solides et volumes | synthèse | — |
| 73 | `sequencer-des-instructions` — Des instructions dans le bon ordre | prévue | `5e.m5.r02` |
| 74 | `entrees-et-sorties-d-un-programme` — Entrées et sorties d’un programme | prévue | `5e.m5.r03` `5e.m5.r01` |
| 75 | `formules-en-blocs` — Une formule en blocs | prévue | `5e.m5.r04` `5e.m5.r05` `5e.m5.r06` |
| 76 | `boucle-repeter-et-parametres` — Répéter n fois : la boucle | prévue | `5e.m5.r08` `5e.m5.r07` |
| 77 | `bilan-programmer-sequences-et-boucles` — Bilan — Programmer : séquences, formules, boucles | synthèse | — |

### Quatrième

| # | leçon | statut | items |
|---:|---|---|---|
| 1 | `produit-de-relatifs` — Multiplier des nombres relatifs | prévue | `4e.m1.r20` |
| 2 | `quotient-de-relatifs` — Diviser des nombres relatifs | prévue | `4e.m1.r20` `4e.m1.r21` `4e.m1.r22` |
| 3 | `comparer-et-additionner-des-fractions` — Comparer et additionner des fractions : le même dénominateur | prévue | `4e.m1.r17` `4e.m1.r01` |
| 4 | `multiplier-des-fractions` — Multiplier des fractions | prévue | `4e.m1.r01` `4e.m1.r24` |
| 5 | `inverse-et-division` — Diviser par une fraction : l’inverse | prévue | `4e.m1.r23` `4e.m1.r01` `4e.m1.r24` |
| 6 | `fractions-en-probleme` — Fractions de fractions : des problèmes de partage | prévue | `4e.m1.r25` `4e.m1.r01` |
| 7 | `bilan-relatifs-et-fractions` — Bilan — Relatifs et fractions : multiplier et diviser | synthèse | — |
| 8 | `carres-parfaits-et-racine-carree` — La racine carrée d’un nombre | prévue | `4e.m1.r15` `4e.m1.r05` |
| 9 | `encadrer-une-racine-carree` — Encadrer et approcher une racine carrée | prévue | `4e.m1.r18` `4e.m1.r26` |
| 10 | `pythagore-calculer-une-longueur` — Le théorème de Pythagore : calculer une longueur | prévue | `4e.m4.r05` `4e.m1.r27` |
| 11 | `reciproque-de-pythagore` — Prouver qu’un triangle est rectangle | prévue | `4e.m4.r05` |
| 12 | `bilan-racine-carree-et-pythagore` — Bilan — Racine carrée et théorème de Pythagore | synthèse | — |
| 13 | `structure-d-une-expression` — Somme ou produit ? La structure d’une expression | prévue | `4e.m1.r09` `4e.m1.r10` |
| 14 | `developper-avec-la-distributivite` — Développer avec la distributivité | prévue | `4e.m1.r10` |
| 15 | `factoriser-avec-la-distributivite` — Factoriser une somme | prévue | `4e.m1.r10` |
| 16 | `programmes-de-calcul-equivalents` — Prouver que deux programmes de calcul sont équivalents | prévue | `4e.m1.r11` `4e.m1.r30` |
| 17 | `resoudre-une-equation` — Résoudre une équation du premier degré | prévue | `4e.m1.r31` `4e.m1.r13` |
| 18 | `choisir-une-inconnue` — Choisir une inconnue et écrire l’équation | prévue | `4e.m1.r12` `4e.m1.r13` |
| 19 | `bilan-calcul-litteral-et-equations` — Bilan — Calcul littéral et équations | synthèse | — |
| 20 | `diagramme-circulaire` — Lire et construire un diagramme circulaire | prévue | `4e.m2.r01` `4e.m2.r13` |
| 21 | `mediane-d-une-serie` — La médiane d’une série | prévue | `4e.m2.r02` `4e.m2.r13` |
| 22 | `vocabulaire-des-probabilites` — Expérience aléatoire, issues, événements | prévue | `4e.m2.r03` `4e.m2.r14` |
| 23 | `calculer-une-probabilite` — Calculer une probabilité | prévue | `4e.m2.r05` `4e.m2.r15` |
| 24 | `evenement-contraire` — L’événement contraire | prévue | `4e.m2.r04` `4e.m2.r05` |
| 25 | `bilan-diagrammes-mediane-et-probabilites` — Bilan — Diagrammes, médiane et probabilités | synthèse | — |
| 26 | `construire-un-triangle` — Construire un triangle à partir de trois mesures | prévue | `4e.m4.r12` |
| 27 | `cas-d-egalite-des-triangles` — Reconnaître des triangles égaux | prévue | `4e.m4.r03` `4e.m4.r09` |
| 28 | `protocole-de-construction` — Écrire un programme de construction | prévue | `4e.m4.r11` `4e.m4.r09` |
| 29 | `bilan-triangles-egaux-et-constructions` — Bilan — Triangles égaux et constructions | synthèse | — |
| 30 | `liste-des-nombres-premiers` — Les nombres premiers jusqu’à 100 | prévue | `4e.m1.r29` |
| 31 | `casser-un-entier-en-facteurs-premiers` — Casser un entier en facteurs premiers | prévue | `4e.m1.r06` |
| 32 | `simplifier-avec-les-nombres-premiers` — Fractions égales et simplification | prévue | `4e.m1.r07` |
| 33 | `partager-en-paquets-identiques` — Partager en paquets identiques | prévue | `4e.m1.r08` |
| 34 | `bilan-nombres-premiers-et-divisibilite` — Bilan — Nombres premiers et divisibilité | synthèse | — |
| 35 | `proportionnalite-sur-un-graphique` — Reconnaître la proportionnalité sur un graphique | prévue | `4e.m2.r06` |
| 36 | `quatrieme-proportionnelle` — Calculer une quatrième proportionnelle | prévue | `4e.m2.r07` |
| 37 | `formule-de-proportionnalite` — Utiliser une formule de proportionnalité | prévue | `4e.m2.r08` |
| 38 | `vitesses-et-debits` — Vitesse, débit, énergie : des grandeurs composées | prévue | `4e.m3.r02` `4e.m3.r04` |
| 39 | `changer-d-unite-de-vitesse-ou-de-debit` — Changer d’unité : km/h, m/s, L/min | prévue | `4e.m3.r03` `4e.m3.r04` |
| 40 | `bilan-proportionnalite-et-grandeurs-composees` — Bilan — Proportionnalité et grandeurs composées | synthèse | — |
| 41 | `volume-pyramide-et-cone` — Volume d’une pyramide et d’un cône | prévue | `4e.m3.r01` `4e.m3.r07` |
| 42 | `patrons-de-pyramides-et-de-cones` — Pyramides et cônes : perspective et patron | prévue | `4e.m4.r02` |
| 43 | `se-reperer-dans-un-pave` — Se repérer dans un pavé droit | prévue | `4e.m4.r01` `4e.m4.r10` |
| 44 | `bilan-pyramides-cones-et-reperage` — Bilan — Pyramides, cônes et repérage dans l’espace | synthèse | — |
| 45 | `ordonner-des-blocs` — Ordonner des blocs pour tracer une figure | prévue | `4e.m5.r04` `4e.m5.r05` `4e.m5.r06` |
| 46 | `conditions-si-alors` — Si … alors : un script qui décide | prévue | `4e.m5.r02` `4e.m5.r06` |
| 47 | `variables-dans-un-script` — Une variable dans un programme | prévue | `4e.m5.r03` |
| 48 | `lutins-et-evenements` — Déclencher un script par un événement | prévue | `4e.m5.r01` |
| 49 | `blocs-personnalises-et-boucles` — Blocs personnalisés et boucle « répéter jusqu’à » | prévue | `4e.m5.r07` `4e.m5.r08` `4e.m5.r09` `4e.m5.r10` |
| 50 | `bilan-programmer-des-lutins` — Bilan — Programmer : boucles, conditions et variables | synthèse | — |
| 51 | `puissances-d-un-nombre` — Écrire un produit répété avec une puissance | prévue | `4e.m1.r04` |
| 52 | `puissances-de-dix` — Puissances de 10 et préfixes | prévue | `4e.m1.r02` `4e.m1.r14` |
| 53 | `notation-scientifique` — Écrire et comparer en notation scientifique | prévue | `4e.m1.r03` `4e.m1.r16` |
| 54 | `ordres-de-grandeur` — Ordres de grandeur : de l’atome à la Lune | prévue | `4e.m1.r19` `4e.m1.r28` |
| 55 | `bilan-puissances-et-ordres-de-grandeur` — Bilan — Puissances et ordres de grandeur | synthèse | — |
| 56 | `agrandir-reduire-une-figure` — Agrandir ou réduire une figure | prévue | `4e.m3.r08` `4e.m2.r09` |
| 57 | `effet-d-un-agrandissement` — Aires et volumes d’un agrandissement | prévue | `4e.m3.r05` `4e.m1.r27` |
| 58 | `thales-triangles-emboites` — Le théorème de Thalès dans des triangles emboîtés | prévue | `4e.m4.r04` `4e.m2.r09` |
| 59 | `parallelisme-par-thales` — Démontrer que deux droites sont parallèles | prévue | `4e.m4.r04` |
| 60 | `cosinus-d-un-angle` — Le cosinus d’un angle aigu | prévue | `4e.m4.r06` |
| 61 | `angle-avec-le-cosinus` — Calculer un angle avec le cosinus | prévue | `4e.m4.r06` |
| 62 | `bilan-agrandissements-thales-et-cosinus` — Bilan — Agrandissements, Thalès et cosinus | synthèse | — |
| 63 | `formule-d-une-dependance` — Exprimer une grandeur par une formule | prévue | `4e.m2.r10` `4e.m2.r16` |
| 64 | `representer-une-dependance` — Tracer le graphique d’une dépendance | prévue | `4e.m2.r11` `4e.m2.r16` |
| 65 | `lire-un-graphique` — Lire un graphique dans les deux sens | prévue | `4e.m2.r12` |
| 66 | `bilan-une-grandeur-en-fonction-d-une-autre` — Bilan — Une grandeur en fonction d’une autre | synthèse | — |
| 67 | `translater-une-figure` — Faire glisser une figure : la translation | prévue | `4e.m4.r07` |
| 68 | `ce-que-conserve-une-translation` — Ce qu’une translation conserve | prévue | `4e.m3.r06` `4e.m4.r14` `4e.m4.r09` |
| 69 | `translation-et-parallelogramme` — Translation et parallélogramme | prévue | `4e.m4.r13` `4e.m4.r09` |
| 70 | `frises-et-pavages` — Translations dans les frises et les pavages | prévue | `4e.m4.r08` |
| 71 | `bilan-translations-et-frises` — Bilan — Translations | synthèse | — |

### Troisième

| # | leçon | statut | items |
|---:|---|---|---|
| 1 | `decomposer-en-facteurs-premiers` — Décomposer un nombre en facteurs premiers | publiée | `3e.m1.r05` |
| 2 | `trouver-le-pgcd` — Trouver le PGCD de deux nombres | publiée | `3e.m1.r07` |
| 3 | `fraction-irreductible` — Rendre une fraction irréductible | publiée | `3e.m1.r06` |
| 4 | `multiples-et-diviseurs-communs` — Engrenages et rendez-vous : quand deux rythmes se retrouvent | publiée | `3e.m1.r07` |
| 5 | `vers-le-brevet-multiples-et-diviseurs` — Vers le brevet — Multiples et diviseurs | synthèse | — |
| 6 | `oppose-d-une-expression` — L’opposé d’une expression et les parenthèses | prévue | `3e.m1.r09` |
| 7 | `double-distributivite` — Développer un produit de deux sommes | prévue | `3e.m1.r10` `3e.m1.r11` |
| 8 | `difference-de-deux-carres` — Factoriser une différence de deux carrés | prévue | `3e.m1.r12` |
| 9 | `prouver-avec-le-calcul-litteral` — Prouver avec des lettres : programmes de calcul | prévue | `3e.m1.r08` |
| 10 | `vers-le-brevet-developper-et-factoriser` — Vers le brevet — Développer et factoriser | synthèse | — |
| 11 | `triangles-semblables` — Reconnaître des triangles semblables | publiée | `3e.m4.r04` `3e.m2.r09` |
| 12 | `thales-configuration-papillon` — Thalès dans le papillon | publiée | `3e.m4.r05` `3e.m2.r09` |
| 13 | `reciproque-de-thales` — Prouver que deux droites sont parallèles | prévue | `3e.m4.r05` |
| 14 | `vers-le-brevet-thales-et-triangles-semblables` — Vers le brevet — Thalès et triangles semblables | synthèse | — |
| 15 | `calculer-avec-des-fractions` — Résoudre des problèmes avec des fractions | prévue | `3e.m1.r01` |
| 16 | `mettre-un-probleme-en-equation` — Mettre un problème en équation | prévue | `3e.m1.r13` |
| 17 | `equation-produit-nul` — Résoudre une équation produit nul | prévue | `3e.m1.r14` |
| 18 | `equation-x-carre-egal-a` — Résoudre l’équation x² = a | prévue | `3e.m1.r15` |
| 19 | `vers-le-brevet-resoudre-des-equations` — Vers le brevet — Résoudre des équations | synthèse | — |
| 20 | `notion-de-fonction` — Qu’est-ce qu’une fonction ? Image et antécédent | prévue | `3e.m2.r10` `3e.m2.r11` |
| 21 | `lire-une-fonction` — Lire une fonction dans un tableau ou sur une courbe | prévue | `3e.m2.r12` `3e.m2.r11` `3e.m2.r13` |
| 22 | `antecedent-par-le-calcul` — Trouver un antécédent par le calcul | prévue | `3e.m2.r14` |
| 23 | `vers-le-brevet-la-notion-de-fonction` — Vers le brevet — La notion de fonction | synthèse | — |
| 24 | `puissances-d-exposant-negatif` — Les puissances d’exposant négatif | prévue | `3e.m1.r02` |
| 25 | `notation-scientifique-en-probleme` — Très grand, très petit : la notation scientifique | prévue | `3e.m1.r03` |
| 26 | `racine-carree-en-probleme` — Utiliser la racine carrée pour calculer une longueur | prévue | `3e.m1.r04` |
| 27 | `vers-le-brevet-puissances-et-racines` — Vers le brevet — Puissances et racine carrée | synthèse | — |
| 28 | `cosinus-sinus-tangente` — Cosinus, sinus et tangente d’un angle | prévue | `3e.m4.r06` |
| 29 | `calculer-un-angle` — Calculer un angle dans un triangle rectangle | prévue | `3e.m4.r06` |
| 30 | `resoudre-un-triangle-rectangle` — Résoudre un triangle rectangle | prévue | `3e.m4.r06` |
| 31 | `vers-le-brevet-trigonometrie` — Vers le brevet — Trigonométrie | synthèse | — |
| 32 | `fonction-lineaire` — Fonction linéaire et proportionnalité | prévue | `3e.m2.r15` `3e.m2.r08` |
| 33 | `fonction-affine` — Fonction affine et sa droite | prévue | `3e.m2.r16` `3e.m2.r17` |
| 34 | `pourcentage-d-evolution` — Augmenter ou baisser d’un pourcentage | prévue | `3e.m2.r07` |
| 35 | `modeliser-avec-une-fonction` — Choisir une fonction pour résoudre un problème | prévue | `3e.m2.r18` `3e.m2.r19` |
| 36 | `vers-le-brevet-fonctions-lineaires-et-affines` — Vers le brevet — Fonctions linéaires et affines | synthèse | — |
| 37 | `etendue-d-une-serie` — Comparer des séries : moyenne, médiane, étendue | prévue | `3e.m2.r01` `3e.m2.r03` |
| 38 | `histogramme` — Lire et tracer un histogramme | prévue | `3e.m2.r02` `3e.m2.r03` |
| 39 | `probabilite-une-epreuve` — Calculer une probabilité en comptant les issues | prévue | `3e.m2.r04` |
| 40 | `probabilite-deux-epreuves` — Deux tirages : le tableau à double entrée | prévue | `3e.m2.r05` |
| 41 | `frequence-et-probabilite` — Simuler le hasard : fréquences et probabilité | prévue | `3e.m2.r06` |
| 42 | `vers-le-brevet-statistiques-et-probabilites` — Vers le brevet — Statistiques et probabilités | synthèse | — |
| 43 | `programmer-des-blocs-personnalises` — Découper un programme en blocs | prévue | `3e.m5.r01` `3e.m5.r02` |
| 44 | `boucles-et-conditions` — Boucles « jusqu’à » et conditions | prévue | `3e.m5.r03` |
| 45 | `scripts-en-parallele` — Faire interagir des lutins | prévue | `3e.m5.r04` |
| 46 | `vers-le-brevet-programmer-avec-des-blocs` — Vers le brevet — Programmer : blocs, boucles et scripts | synthèse | — |
| 47 | `rotation` — Faire tourner une figure : la rotation | prévue | `3e.m4.r07` `3e.m3.r06` |
| 48 | `homothetie` — Agrandir depuis un point : l’homothétie | prévue | `3e.m4.r08` |
| 49 | `effet-d-une-homothetie` — Longueurs, aires et volumes après une homothétie | prévue | `3e.m3.r07` `3e.m4.r08` |
| 50 | `frises-pavages-rosaces` — Frises, pavages et rosaces | prévue | `3e.m4.r09` |
| 51 | `demontrer-en-geometrie` — Rédiger une démonstration en géométrie | prévue | `3e.m4.r10` |
| 52 | `vers-le-brevet-rotations-et-homotheties` — Vers le brevet — Rotations et homothéties | synthèse | — |
| 53 | `volume-boule-et-assemblages` — Volume d’une boule et de solides assemblés | prévue | `3e.m3.r01` `3e.m3.r02` |
| 54 | `grandeurs-composees` — Vitesse, débit, masse volumique | prévue | `3e.m3.r03` `3e.m3.r05` |
| 55 | `conversions-grandeurs-composees` — Convertir des vitesses, des débits et des volumes | prévue | `3e.m3.r04` `3e.m3.r05` |
| 56 | `vers-le-brevet-grandeurs-et-volumes` — Vers le brevet — Vitesses, débits et volumes | synthèse | — |
| 57 | `se-reperer-sur-une-sphere` — Se repérer sur une sphère : latitude et longitude | prévue | `3e.m4.r01` |
| 58 | `representations-des-solides` — Patrons, perspective et vues d’un solide | prévue | `3e.m4.r02` |
| 59 | `sections-planes` — Couper un solide : les sections planes | prévue | `3e.m4.r03` |
| 60 | `vers-le-brevet-representer-l-espace` — Vers le brevet — Représenter l’espace | synthèse | — |

