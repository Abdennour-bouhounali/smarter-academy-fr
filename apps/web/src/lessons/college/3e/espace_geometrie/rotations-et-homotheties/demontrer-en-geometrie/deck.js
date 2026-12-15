/**
 * « Révision » of lesson `demontrer-en-geometrie` — its OWN deck (features/revision/deck.js; REVISION_PAGE.md §4): three
 * stops, one per idea of the lesson, each in the same rhythm — the rule, a subject as on the brevet, a trap, « à toi ».
 * Hand-written: contexts and numbers of its own (a garden gate, a tent, a garden shed, a roof truss — none is the
 * world's, none the bank's, none a textbook's). Every number is re-computed by `deck.test.js` of this folder.
 */
export const DECK = {
  stops: [
    {
      id: 'donnees',
      name: 'La bonne carte',
      title: 'Des données à la propriété',
      cards: [
        {
          kind: 'rule',
          ask: 'Quand peut-on utiliser une propriété ?',
          body: [
            'Quand chacune de ses hypothèses est une donnée de la figure, ou a déjà été prouvée.',
            'Sa conclusion doit être ce qu’on cherche. Ce qui a l’air vrai n’est pas une donnée.',
          ],
          formula: '$\\text{données} \\to \\text{propriété} \\to \\text{conclusion}$',
        },
        {
          kind: 'brevet',
          ask: [
            "Un portail $[OP]$ de $128$ cm de large et $165$ cm de haut tourne de $105^\\circ$ autour de son gond $O$ ; $P'$ est l’image de $P$.",
            "1) Quelles données servent pour calculer $OP'$ ?",
            '2) Quelle propriété utilise-t-on ?',
            '3) Conclus.',
          ],
          lines: [
            '1) le centre $O$, l’angle de $105^\\circ$ et $OP = 128$ cm',
            '2) une rotation conserve les longueurs',
            "3) $OP' = OP = 128$ cm",
            'La hauteur du portail ne sert pas.',
          ],
        },
        {
          kind: 'trap',
          ask: '« Les deux rails ont l’air parallèles ; donc, d’après Thalès… »',
          why: [
            'Non : ce qui a l’air vrai sur la figure n’est pas une donnée.',
            'Il faut d’abord prouver le parallélisme, par exemple avec deux angles droits sur une même droite.',
          ],
        },
        {
          kind: 'pick',
          ask: 'On sait que $(EF) \\perp (d)$ et $(GH) \\perp (d)$. Pour prouver $(EF) \\parallel (GH)$, on utilise…',
          options: [
            'deux droites perpendiculaires à une même droite sont parallèles',
            'le théorème de Thalès',
            'la réciproque du théorème de Thalès',
            'une rotation conserve les longueurs',
          ],
          correct: 0,
          wrong: {
            1: 'Thalès suppose déjà deux droites parallèles : c’est ce qu’on veut prouver.',
            2: 'La réciproque demande des longueurs : aucune n’est donnée.',
            3: 'Aucune rotation n’est donnée, et on ne cherche pas une longueur.',
          },
          ok: 'Les deux angles droits sont des données : la propriété s’applique.',
        },
      ],
    },
    {
      id: 'rediger',
      name: 'Les étapes',
      title: 'Rédiger une démonstration en étapes',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment s’écrit une étape de démonstration ?',
          body: [
            'On sait que : les données utiles. Or : une propriété. Donc : sa conclusion.',
            'La conclusion d’une étape peut servir de donnée à l’étape suivante.',
          ],
          formula: '$\\text{On sait que} \\quad\\to\\quad \\text{Or} \\quad\\to\\quad \\text{Donc}$',
        },
        {
          kind: 'brevet',
          ask: [
            'Une tente : le mât $[MN]$ et un arceau $[PQ]$ sont perpendiculaires au sol $(SN)$ ; $S, Q, N$ et $S, P, M$ sont alignés. $MN = 2{,}4$ m, $SN = 3{,}2$ m, $SQ = 1{,}2$ m.',
            '1) Démontre que $(PQ) \\parallel (MN)$.',
            '2) Écris l’égalité de Thalès.',
            '3) Calcule $PQ$.',
          ],
          lines: [
            '1) On sait que $(PQ) \\perp (SN)$ et $(MN) \\perp (SN)$ ; or deux droites perpendiculaires à une même droite sont parallèles ; donc $(PQ) \\parallel (MN)$.',
            '2) Avec $(PQ) \\parallel (MN)$ et les points alignés : $\\dfrac{SQ}{SN} = \\dfrac{SP}{SM} = \\dfrac{PQ}{MN}$',
            '3) $PQ = 2{,}4 \\times 1{,}2 \\div 3{,}2 = 0{,}9$ m',
            'L’arceau mesure 0,9 m : l’étape 1 a donné ses parallèles à l’étape 2.',
          ],
        },
        {
          kind: 'trap',
          ask: "« On sait qu’une rotation conserve les longueurs ; or $OA = 4$ cm ; donc $OA' = 4$ cm. »",
          why: [
            'Non : la règle et la mesure sont échangées.',
            'Après « On sait que » vient $OA = 4$ cm ; après « Or », la règle.',
          ],
        },
        {
          kind: 'type',
          ask: [
            'Un abri de jardin, même figure : $MN = 2$ m, $SN = 2{,}5$ m, $SQ = 1{,}5$ m.',
            'Combien mesure $PQ$, en m ?',
          ],
          before: 'longueur :',
          answer: 1.2,
          wrong: [
            { is: 1.875, why: 'Tu as retourné un des quotients : petit sur grand des deux côtés.' },
            { is: 0.8, why: 'Tu as pris $QN$ à la place de $SQ$ : Thalès part du sommet $S$.' },
            { is: 3, why: 'Tu as multiplié sans diviser par $SN$.' },
          ],
          miss: 'Pas encore. Quelle égalité de Thalès écrire, depuis $S$ ?',
          ok: 'Les parallèles d’abord, puis Thalès.',
          done: '$PQ = 2 \\times 1{,}5 \\div 2{,}5 = 1{,}2$ m',
        },
      ],
    },
    {
      id: 'remonter',
      name: 'La question',
      title: 'Enchaîner plusieurs propriétés',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment trouver une longueur qui demande plusieurs propriétés ?',
          body: [
            'On part de la question : quelle propriété la donne, de quoi a-t-elle besoin ?',
            'Chaque besoin devient une question ; puis on rédige dans l’ordre, des données vers la réponse.',
          ],
          formula:
            '$\\text{question} \\quad\\leftarrow\\quad \\text{propriété} \\quad\\leftarrow\\quad \\text{données}$',
        },
        {
          kind: 'brevet',
          ask: [
            'Une ferme de charpente : $ABC$ est rectangle en $B$, $AB = 2{,}4$ m, $BC = 1$ m. Un entrait $[EF]$ est perpendiculaire à $(AB)$, avec $E \\in [AB]$, $F \\in [AC]$ et $AE = 1{,}8$ m.',
            '1) Calcule $AC$.',
            '2) Démontre que $(EF) \\parallel (BC)$.',
            '3) Calcule $AF$.',
          ],
          lines: [
            '1) $ABC$ rectangle en $B$ : $AC^2 = 2{,}4^2 + 1^2 = 6{,}76$, donc $AC = 2{,}6$ m',
            '2) $(EF) \\perp (AB)$ et $(BC) \\perp (AB)$ : elles sont parallèles',
            '3) Thalès : $AF = 2{,}6 \\times 1{,}8 \\div 2{,}4 = 1{,}95$ m',
            'Pour $AF$, Thalès avait besoin de $AC$ et du parallèle : on les a cherchés d’abord.',
          ],
        },
        {
          kind: 'trap',
          ask: '« Sur ce toit brisé, $A$, $B$ et $E$ ne sont pas alignés, mais j’applique Thalès quand même. »',
          why: [
            'Non : Thalès demande des points alignés.',
            'Avant d’utiliser une propriété, on vérifie chacune de ses hypothèses.',
          ],
        },
        {
          kind: 'pick',
          ask: 'Dans la ferme, pour calculer $AF$ avec Thalès, il faut d’abord…',
          options: [
            '$(EF) \\parallel (BC)$ et la longueur $AC$',
            'la longueur $EF$ seulement',
            'l’aire du triangle $ABC$',
            'la mesure de l’angle $\\widehat{A}$',
          ],
          correct: 0,
          wrong: {
            1: 'Thalès a besoin de deux droites parallèles ; et $AF$ se lit avec $AC$, pas avec $EF$.',
            2: 'Aucune hypothèse de Thalès ne parle d’aire.',
            3: 'Thalès n’a pas besoin d’angle : des parallèles et des points alignés.',
          },
          ok: 'Remonter : $AF$ demande Thalès, qui demande le parallèle et $AC$.',
        },
      ],
    },
  ],
};
