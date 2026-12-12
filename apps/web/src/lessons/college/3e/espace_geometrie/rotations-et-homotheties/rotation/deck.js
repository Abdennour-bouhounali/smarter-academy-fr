/**
 * « Révision » of lesson `rotation` — its OWN deck (features/revision/deck.js; REVISION_PAGE.md §4): three stops, one
 * per idea of the lesson, each in the same rhythm — the rule, a subject as on the brevet, a trap, « à toi ».
 * Hand-written: contexts and numbers of its own (a clock's hand, a merry-go-round, a triangle on a grid, a fan, a logo —
 * none is the world's, none the bank's, none a textbook's). Every number is re-computed by `deck.test.js` of this
 * folder.
 */
export const DECK = {
  stops: [
    {
      id: 'image-point',
      name: 'Un point',
      title: 'L’image d’un point',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment construire l’image d’un point par une rotation ?',
          body: [
            "Le point reste sur le cercle de centre $O$ qui passe par lui : $OM' = OM$.",
            "L’angle se mesure en $O$, de $M$ vers $M'$, dans le sens donné : $\\widehat{MOM'} = \\alpha$.",
          ],
          formula: "$OM' = OM \\qquad \\widehat{MOM'} = \\alpha$",
        },
        {
          kind: 'brevet',
          ask: [
            'L’aiguille des minutes d’une horloge mesure $9$ cm ; elle tourne autour du centre $O$ du cadran.',
            '1) De combien de degrés tourne-t-elle en une minute ?',
            '2) De combien de degrés tourne-t-elle en $20$ minutes ?',
            '3) À quelle distance de $O$ sa pointe arrive-t-elle ?',
          ],
          lines: [
            '1) $360 \\div 60 = 6$ : $6^\\circ$ par minute',
            '2) $20 \\times 6 = 120$ : $120^\\circ$ dans le sens des aiguilles',
            "3) $OP' = OP = 9$ cm",
            'La pointe a tourné de $120^\\circ$ et reste à $9$ cm du centre.',
          ],
        },
        {
          kind: 'trap',
          ask: '« Tourner de $40^\\circ$ dans le sens des aiguilles, c’est tourner de $40^\\circ$ dans l’autre sens. »',
          why: [
            'Non : le point n’arrive pas au même endroit.',
            'Dans l’autre sens, il faut tourner de $360 - 40 = 320^\\circ$.',
          ],
        },
        {
          kind: 'type',
          ask: [
            'Un cheval de manège est à $4{,}2$ m du centre.',
            'Le manège tourne de $150^\\circ$. À quelle distance du centre est le cheval ?',
          ],
          before: 'distance en m :',
          answer: 4.2,
          wrong: [
            { is: 8.4, why: 'En tournant, le cheval ne s’éloigne pas du centre.' },
            { is: 2.1, why: 'En tournant, le cheval ne se rapproche pas du centre.' },
          ],
          miss: 'Pas encore. En tournant, le cheval reste sur son cercle.',
          ok: 'Une rotation garde la distance au centre.',
          done: "$OC' = OC$ : le cheval reste à la même distance du centre",
        },
      ],
    },
    {
      id: 'image-figure',
      name: 'Une figure',
      title: 'L’image d’une figure',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment construire l’image d’une figure par une rotation ?',
          body: [
            'Je construis l’image de chaque sommet, puis je relie les images dans le même ordre.',
            'La figure image est la même figure, tournée : un côté et son image forment l’angle de la rotation.',
          ],
          formula: "$A \\mapsto A' \\quad B \\mapsto B' \\quad C \\mapsto C'$",
        },
        {
          kind: 'brevet',
          ask: [
            'Dans un repère d’origine $O$, le triangle $ABC$ a pour sommets $A(2 ; 1)$, $B(5 ; 1)$, $C(2 ; 3)$. On le tourne de $90^\\circ$ autour de $O$, dans le sens inverse des aiguilles d’une montre.',
            "1) Donne les coordonnées de $A'$.",
            "2) Donne les coordonnées de $B'$.",
            "3) Donne les coordonnées de $C'$.",
          ],
          lines: [
            "1) Un quart de tour : $(x ; y)$ arrive en $(-y ; x)$, donc $A'(-1 ; 2)$",
            "2) $B'(-1 ; 5)$",
            "3) $C'(-3 ; 2)$",
            "Le triangle $A'B'C'$ est $ABC$ tourné : $(AB)$ et $(A'B')$ sont perpendiculaires.",
          ],
        },
        {
          kind: 'trap',
          ask: '« Pour construire l’image d’un carré, je construis l’image d’un sommet, puis je fais glisser le carré jusqu’à lui. »',
          why: [
            'Non : en glissant, le carré garde sa direction.',
            'L’image est tournée : je construis l’image de chaque sommet.',
          ],
        },
        {
          kind: 'pick',
          ask: 'Le point $(3 ; 4)$ tourne de $90^\\circ$ autour de $O(0 ; 0)$, dans le sens des aiguilles d’une montre. Son image :',
          options: ['$(4 ; -3)$', '$(-4 ; 3)$', '$(-3 ; -4)$', '$(3 ; -4)$'],
          correct: 0,
          wrong: {
            1: 'C’est un quart de tour dans le sens inverse des aiguilles.',
            2: 'C’est un demi-tour.',
            3: 'C’est le symétrique par rapport à l’axe horizontal : la figure serait retournée.',
          },
          ok: 'Un quart de tour dans le sens des aiguilles : $(x ; y)$ arrive en $(y ; -x)$.',
        },
      ],
    },
    {
      id: 'conservation',
      name: 'Ce qui est gardé',
      title: 'Ce que la rotation conserve',
      cards: [
        {
          kind: 'rule',
          ask: 'Que garde une figure quand elle tourne ?',
          body: [
            'Une rotation conserve les longueurs, les angles et les aires.',
            'Entre $n$ figures identiques régulièrement réparties autour d’un centre : $360^\\circ \\div n$.',
          ],
          formula: "$A'B' = AB \\quad \\widehat{A'B'C'} = \\widehat{ABC} \\quad \\mathcal{A}' = \\mathcal{A}$",
        },
        {
          kind: 'brevet',
          ask: [
            'Un éventail a $7$ lames identiques : chacune est l’image de la précédente par une rotation de centre $O$. Une lame est un triangle de base $3$ cm et de hauteur $16$ cm.',
            '1) Calcule l’aire d’une lame.',
            '2) Calcule l’aire des $7$ lames.',
            '3) Deux lames voisines forment un angle de $18^\\circ$. Quel angle entre la première et la dernière ?',
          ],
          lines: [
            '1) $3 \\times 16 \\div 2 = 24$ : $24$ cm²',
            '2) les lames ont la même aire : $7 \\times 24 = 168$ cm²',
            '3) six écarts : $6 \\times 18 = 108^\\circ$',
            'L’éventail ouvert couvre $168$ cm² sur un angle de $108^\\circ$.',
          ],
        },
        {
          kind: 'trap',
          ask: '« Un triangle a un angle de $30^\\circ$. Tourné de $50^\\circ$, cet angle mesure $30 + 50 = 80^\\circ$. »',
          why: [
            'Non : une rotation conserve les angles.',
            'L’angle de la rotation n’est pas un angle de la figure : l’image a toujours un angle de $30^\\circ$.',
          ],
        },
        {
          kind: 'type',
          ask: [
            'Un logo a $5$ pales identiques autour d’un centre ; une pale a un périmètre de $13{,}4$ cm.',
            'Quelle longueur de ruban pour border les $5$ pales ?',
          ],
          before: 'ruban en cm :',
          answer: 67,
          wrong: [
            { is: 13.4, why: 'C’est le tour d’une seule pale.' },
            { is: 72, why: 'C’est l’angle entre deux pales voisines, pas une longueur.' },
          ],
          miss: 'Pas encore. Chaque pale est l’image d’une autre : le même périmètre, cinq fois.',
          ok: 'Une rotation garde les longueurs : cinq fois le même tour.',
          done: '$5 \\times 13{,}4 = 67$ cm',
        },
      ],
    },
  ],
};
